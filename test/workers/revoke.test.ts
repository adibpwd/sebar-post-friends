import { env } from "cloudflare:test";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { removeAccounts } from "../../worker/lib/accounts";
import { decryptJson, encryptJson } from "../../worker/lib/crypto";
import { ensureSchema } from "../../worker/lib/migrate";
import { checkYouTubeAuthorizations } from "../../worker/lib/youtube-auth";
import { json, mockFetch } from "../helpers";

// Token revocation on removal and the periodic YouTube authorization check, against a real D1.

const DAY = 24 * 60 * 60 * 1000;
const E = { ...env, PUBLIC_URL: "https://pf.example.com" } as unknown as Env;
const run = (sql: string, ...binds: unknown[]) => E.DB.prepare(sql).bind(...binds).run();
const one = <T = any>(sql: string, ...binds: unknown[]) => E.DB.prepare(sql).bind(...binds).first<T>();

async function account(id: string, refreshToken: string, opts: { age?: number; status?: string; meta?: object } = {}) {
  const t = Date.now() - (opts.age ?? 0);
  await run(
    `INSERT INTO accounts (id, provider, external_id, name, credentials_enc, expires_at, meta, status, created_at, updated_at, workspace_id)
     VALUES (?, 'youtube', ?, ?, ?, ?, ?, ?, ?, ?, 'ws_r')`,
    id,
    `UC_${id}`,
    `Channel ${id}`,
    await encryptJson(E, { accessToken: `at-${id}`, refreshToken }),
    Date.now() + DAY,
    JSON.stringify(opts.meta ?? {}),
    opts.status ?? "active",
    t,
    t,
  );
}

function platform(routes: Parameters<typeof mockFetch>[0]) {
  const m = mockFetch(routes);
  vi.stubGlobal("fetch", m.fetch);
  return m;
}

beforeAll(async () => {
  await ensureSchema(E.DB);
  await run("INSERT INTO platform_apps (provider, config_enc, updated_at) VALUES ('youtube', ?, 0)", await encryptJson(E, { clientId: "CID", clientSecret: "CS" }));
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await run("DELETE FROM posts");
  await run("DELETE FROM accounts");
});

describe("removeAccounts", () => {
  it("revokes the refresh token at Google", async () => {
    await account("a", "RT-a");
    const m = platform([["POST https://oauth2.googleapis.com/revoke", () => undefined]]);
    expect(await removeAccounts(E, ["a"])).toEqual([]);
    expect(m.requests.map((r) => r.form)).toEqual([{ token: "RT-a" }]);
    expect(await one("SELECT 1 FROM accounts WHERE id = 'a'")).toBeNull();
  });

  it("keeps a token another account still uses; revokes once when both go", async () => {
    await account("a", "RT-s");
    await account("b", "RT-s");
    const m = platform([["POST https://oauth2.googleapis.com/revoke", () => undefined]]);
    await removeAccounts(E, ["a"]);
    expect(m.requests).toHaveLength(0);
    await account("c", "RT-s");
    await removeAccounts(E, ["b", "c"]);
    expect(m.requests).toHaveLength(1);
  });

  it("removes the account even when the platform fails, and reports it", async () => {
    await account("a", "RT-a");
    platform([["POST https://oauth2.googleapis.com/revoke", () => json({ error: "backend" }, 500)]]);
    expect(await removeAccounts(E, ["a"])).toEqual(["a"]);
    expect(await one("SELECT 1 FROM accounts WHERE id = 'a'")).toBeNull();
  });

  it("treats an already revoked token as done", async () => {
    await account("a", "RT-a");
    platform([["POST https://oauth2.googleapis.com/revoke", () => json({ error: "invalid_token" }, 400)]]);
    expect(await removeAccounts(E, ["a"])).toEqual([]);
  });
});

describe("checkYouTubeAuthorizations", () => {
  const token = (error?: string, status = 400) =>
    ["POST https://oauth2.googleapis.com/token", () => (error ? json({ error }, status) : { access_token: "new", expires_in: 3600 })] as const;

  async function published(id: string) {
    await run(
      `INSERT INTO posts (id, group_id, account_id, status, content, external_id, external_url, metrics, created_at, updated_at, workspace_id)
       VALUES (?, 'g', ?, 'published', 'my text', 'vid1', 'https://youtu.be/vid1', '{"views":5}', 0, 0, 'ws_r')`,
      `p_${id}`,
      id,
    );
  }

  it("refreshes the token and the channel data of an account checked over 7 days ago", async () => {
    await account("a", "RT-a", { age: 8 * DAY });
    platform([
      [...token()],
      ["GET https://www.googleapis.com/youtube/v3/channels", () => ({ items: [{ id: "UC_a", snippet: { title: "Renamed" } }] })],
    ]);
    await checkYouTubeAuthorizations(E);
    const row = await one("SELECT name, meta FROM accounts WHERE id = 'a'");
    expect(row.name).toBe("Renamed");
    expect(JSON.parse(row.meta).channelCheckedAt).toBeGreaterThan(Date.now() - 60_000);
    expect(JSON.parse(row.meta).authCheckedAt).toBeGreaterThan(Date.now() - 60_000);
  });

  it("deletes API data, not the user's posts, 23 days after the last good check of a revoked grant", async () => {
    await account("a", "RT-a", { age: 30 * DAY, status: "reconnect" });
    await published("a");
    platform([[...token("invalid_grant")]]);
    await checkYouTubeAuthorizations(E);
    const acc = await one("SELECT * FROM accounts WHERE id = 'a'");
    expect(acc).toMatchObject({ name: "YouTube channel", status: "reconnect" });
    expect(await decryptJson(E, acc.credentials_enc)).toEqual({});
    expect(await one("SELECT content, external_id, metrics FROM posts WHERE id = 'p_a'")).toEqual({ content: "my text", external_id: null, metrics: null });
  });

  it("waits while the last good check is recent", async () => {
    await account("a", "RT-a", { age: 30 * DAY, meta: { authCheckedAt: Date.now() - 2 * DAY } });
    await published("a");
    platform([[...token("invalid_grant")]]);
    await checkYouTubeAuthorizations(E);
    expect((await one("SELECT external_id FROM posts WHERE id = 'p_a'")).external_id).toBe("vid1");
    expect((await one("SELECT status FROM accounts WHERE id = 'a'")).status).toBe("reconnect");
  });

  it("never deletes data over a wrong client secret or an outage", async () => {
    await account("a", "RT-a", { age: 60 * DAY });
    await published("a");
    platform([[...token("invalid_client", 401)]]);
    await checkYouTubeAuthorizations(E);
    expect((await one("SELECT external_id FROM posts WHERE id = 'p_a'")).external_id).toBe("vid1");
  });
});
