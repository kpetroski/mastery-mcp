/**
 * IAP authentication for talent.shopify.io
 *
 * talent.shopify.io is behind Google Identity-Aware Proxy (IAP).
 * For user accounts, IAP tokens require a browser-based OAuth flow —
 * gcloud can't mint them directly. The pragmatic approach:
 *
 * 1. Set TALENT_IAP_COOKIE env var (copy from browser DevTools)
 * 2. Or run `mastery-mcp login` to open browser and capture the cookie
 *
 * To get the cookie manually:
 *   1. Open https://talent.shopify.io in Chrome
 *   2. DevTools → Application → Cookies → talent.shopify.io
 *   3. Copy the value of __Host-GCP_IAP_AUTH_TOKEN_
 *   4. export TALENT_IAP_COOKIE="<value>"
 */

export function getIapToken(): string {
  const token = process.env.TALENT_IAP_COOKIE;

  if (!token) {
    throw new Error(
      [
        "TALENT_IAP_COOKIE environment variable not set.",
        "",
        "To get your IAP cookie:",
        "  1. Open https://talent.shopify.io in Chrome",
        "  2. DevTools (Cmd+Option+I) → Application → Cookies",
        "  3. Copy the value of __Host-GCP_IAP_AUTH_TOKEN_",
        "  4. Set it: export TALENT_IAP_COOKIE='<value>'",
        "  5. Then re-add the MCP server:",
        "     claude mcp add mastery-mcp -e TALENT_IAP_COOKIE=$TALENT_IAP_COOKIE -- node /path/to/mastery-mcp/dist/index.js",
        "",
        "The cookie is valid for ~1 hour. Refresh by repeating the steps.",
      ].join("\n"),
    );
  }

  return token;
}
