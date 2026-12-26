// YouTube API Developer Policies III.D.2 / III.E.4: reconfirm at least every 30 days that we are still authorized,
// refresh the channel data we keep, and delete API data of users whose tokens can no longer be refreshed.
import { getProvider } from "../providers/registry";
import { ProviderError } from "../providers/errors";
import { ownChannels } from "../providers/youtube";
import { freshAccount, providerContext, type AccountRow } from "./accounts";
import { deleteAvatars } from "./avatars";
import { encryptJson } from "./crypto";
import { now, parseJson } from "./util";

const DAY = 24 * 60 * 60 * 1000;
export const RECHECK_MS = 7 * DAY;
const RETRY_MS = 20 * 60 * 60 * 1000;
/** Days since the last successful check after which a revoked account's data goes (keeps deletion within 30 days). */
export const PURGE_AFTER_MS = 23 * DAY;
export const CHECKS_PER_RUN = 4;

const LOST_MESSAGE = "YouTube access was removed. The channel data was deleted here; reconnect to continue.";

export async function checkYouTubeAuthorizations(env: Env): Promise<void> {
  const t = now();
  const { results } = await env.DB.prepare(
    `SELECT * FROM accounts WHERE provider = 'youtube' AND json_extract(meta, '$.authPurgedAt') IS NULL
       AND COALESCE(json_extract(meta, '$.channelCheckedAt'), reconnected_at, created_at) < ?
       AND COALESCE(json_extract(meta, '$.authTriedAt'), 0) < ?
       AND (workspace_id IS NULL OR workspace_id NOT IN (SELECT id FROM workspaces WHERE is_demo = 1))
     ORDER BY COALESCE(json_extract(meta, '$.authTriedAt'), 0), created_at LIMIT ?`,
  )
    .bind(t - RECHECK_MS, t - RETRY_MS, CHECKS_PER_RUN)
    .all<AccountRow>();
  if (!results.length) return;
  const provider = getProvider("youtube")!;
  const ctx = await providerContext(env, provider);
  for (const row of results) {
    try {
      const account = await freshAccount(env, provider, ctx, row, { force: true });
      const channel = (await ownChannels(ctx, String(account.credentials.accessToken))).find((c) => c.externalId === row.external_id);
      if (!channel) throw new Error("channel not returned by YouTube");
      await env.DB.prepare(
        `UPDATE accounts SET name = ?, username = ?, profile_url = ?, avatar_url = COALESCE(?, avatar_url), avatar_checked_at = NULL,
           meta = json_set(meta, '$.channelCheckedAt', ?) WHERE id = ?`,
      )
        .bind(channel.name, channel.username ?? null, channel.profileUrl ?? null, channel.avatarUrl ?? null, now(), row.id)
        .run();
    } catch (err) {
      console.warn(`authorization check of youtube/${row.id} failed`, err);
      await env.DB.prepare("UPDATE accounts SET meta = json_set(meta, '$.authTriedAt', ?) WHERE id = ?").bind(now(), row.id).run();
      // Only Google's explicit refusal of the grant deletes data: not an outage or a wrong client secret.
      const revoked = err instanceof ProviderError && (err.body as { error?: string } | undefined)?.error === "invalid_grant";
      const meta = parseJson<{ authCheckedAt?: number }>(row.meta, {});
      const lastOk = meta.authCheckedAt ?? row.reconnected_at ?? row.created_at;
      if (revoked && now() - lastOk >= PURGE_AFTER_MS) await purgeApiData(env, row.id);
    }
  }
}

/** Delete what came from the YouTube API. The user's own posts, drafts and schedules stay. */
async function purgeApiData(env: Env, id: string): Promise<void> {
  const ofAccount = "SELECT id FROM posts WHERE account_id = ?";
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM post_metrics WHERE post_id IN (${ofAccount})`).bind(id),
    env.DB.prepare("DELETE FROM account_metrics WHERE account_id = ?").bind(id),
    env.DB.prepare(`DELETE FROM post_logs WHERE post_id IN (${ofAccount} AND external_id IS NOT NULL)`).bind(id),
    env.DB.prepare(
      `UPDATE posts SET external_id = NULL, external_url = NULL, external_data = NULL, metrics = NULL, metrics_at = NULL,
         metrics_next_at = NULL WHERE account_id = ?`,
    ).bind(id),
    env.DB.prepare(
      `UPDATE accounts SET name = 'YouTube channel', username = NULL, avatar_url = NULL, profile_url = NULL, credentials_enc = ?,
         expires_at = NULL, refresh_expires_at = NULL, metrics = NULL, metrics_status = NULL, metrics_message = NULL,
         metrics_checked_at = NULL, metrics_next_at = NULL, status = 'reconnect', status_message = ?, updated_at = ?,
         meta = json_set(json_remove(meta, '$.country'), '$.authPurgedAt', ?) WHERE id = ?`,
    ).bind(await encryptJson(env, {}), LOST_MESSAGE, now(), now(), id),
  ]);
  await deleteAvatars(env, [id]);
}
