import { describe, expect, it } from "vitest";
import { tiktok } from "../../worker/providers/tiktok";
import { tiktokBusiness } from "../../worker/providers/tiktok_business";
import { json, mockFetch, testAccount, testContext } from "../helpers";

const app = { clientKey: "CK", clientSecret: "CS" };

describe("tiktok revoke", () => {
  it("revokes a live access token", async () => {
    const m = mockFetch([["POST https://open.tiktokapis.com/v2/oauth/revoke/", () => undefined]]);
    await tiktok.revoke!(testContext(m.fetch, app, "tiktok"), testAccount({ expiresAt: Date.now() + 3_600_000 }));
    expect(m.requests[0].form).toEqual({ client_key: "CK", client_secret: "CS", token: "AT" });
  });

  it("refreshes an expired access token first", async () => {
    const m = mockFetch([
      ["POST https://open.tiktokapis.com/v2/oauth/token/", () => ({ access_token: "AT2" })],
      ["POST https://open.tiktokapis.com/v2/oauth/revoke/", () => undefined],
    ]);
    await tiktok.revoke!(testContext(m.fetch, app, "tiktok"), testAccount({ expiresAt: 1 }));
    expect(m.requests[1].form?.token).toBe("AT2");
  });

  it("fails on an error answered with HTTP 200", async () => {
    const m = mockFetch([["POST https://open.tiktokapis.com/v2/oauth/revoke/", () => json({ error: "invalid_request" })]]);
    await expect(tiktok.revoke!(testContext(m.fetch, app, "tiktok"), testAccount())).rejects.toThrow("invalid_request");
  });

  it("uses the Business API for business accounts", async () => {
    const m = mockFetch([["POST https://business-api.tiktok.com/open_api/v1.3/tt_user/oauth2/revoke/", () => ({ code: 0, data: {} })]]);
    await tiktokBusiness.revoke!(testContext(m.fetch, app, "tiktok_business"), testAccount());
    expect(m.requests[0].json).toEqual({ client_id: "CK", client_secret: "CS", access_token: "AT" });
  });
});
