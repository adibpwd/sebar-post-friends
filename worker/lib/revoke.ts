// Revoke platform access when a connection is removed (YouTube API Developer Policies III.D.2; TikTok oauth/revoke).
import { getProvider } from "../providers/registry";
import { accountRecord, providerContext, type AccountRow } from "./accounts";
import { decryptJson } from "./crypto";

/** Revocations per call (Free plan subrequest budget). The rest is reported as failed. */
export const MAX_REVOKES = 15;
/** A platform that does not answer must not hang "Remove". */
const REVOKE_TIMEOUT_MS = 10_000;

/**
 * Call after the account rows are deleted. Best effort and never throws: returns the ids of accounts whose access
 * could not be revoked. A token still used by a remaining account (several channels of one login) is left alone,
 * because revoking it would disconnect that account too.
 */
export async function revokeTokens(env: Env, rows: AccountRow[]): Promise<string[]> {
  const targets = rows.filter((r) => getProvider(r.provider)?.revoke);
  if (!targets.length) return [];
  const failed: string[] = [];
  try {
    const ids = [...new Set(targets.map((r) => r.provider))];
    const { results } = await env.DB.prepare(`SELECT credentials_enc FROM accounts WHERE provider IN (${ids.map(() => "?").join(",")})`)
      .bind(...ids)
      .all<{ credentials_enc: string }>();
    const inUse = new Set<string>();
    for (const r of results) {
      const c = await decryptJson<{ refreshToken?: string }>(env, r.credentials_enc).catch(() => null);
      if (c?.refreshToken) inUse.add(c.refreshToken);
    }
    let calls = 0;
    for (const row of targets) {
      try {
        const provider = getProvider(row.provider)!;
        const account = await accountRecord(env, row);
        const key = account.credentials.refreshToken;
        if (key && inUse.has(key)) continue;
        if (calls >= MAX_REVOKES) throw new Error("revocation limit reached");
        calls++;
        const ctx = await providerContext(env, provider);
        const fetchWithTimeout: typeof fetch = (input, init) => ctx.fetch(input, { ...init, signal: AbortSignal.timeout(REVOKE_TIMEOUT_MS) });
        await provider.revoke!({ ...ctx, fetch: fetchWithTimeout }, account);
        if (key) inUse.add(key); // Already revoked: a sibling removed in the same call needs no second request.
      } catch (err) {
        console.error(`revoke ${row.provider}/${row.id} failed`, err);
        failed.push(row.id);
      }
    }
  } catch (err) {
    console.error("revocation failed", err);
    return targets.map((r) => r.id);
  }
  return failed;
}
