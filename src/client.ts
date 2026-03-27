import { getIapToken } from "./auth.js";

const BASE_URL = "https://talent.shopify.io";

let sessionCookie: string | null = null;

async function extractSessionCookie(response: Response): Promise<void> {
  const setCookies = response.headers.getSetCookie?.() ?? [];
  for (const cookie of setCookies) {
    if (cookie.startsWith("_soleil_session=")) {
      sessionCookie = cookie.split(";")[0];
    }
  }
}

function buildCookieHeader(iapToken: string): string {
  const cookies = [`__Host-GCP_IAP_AUTH_TOKEN_=${iapToken}`];
  if (sessionCookie) {
    cookies.push(sessionCookie);
  }
  return cookies.join("; ");
}

export async function fetchTalent(
  path: string,
  options: { json?: boolean } = {},
): Promise<{ status: number; body: string }> {
  const iapToken = getIapToken();
  const url = `${BASE_URL}${path}`;

  const headers: Record<string, string> = {
    Cookie: buildCookieHeader(iapToken),
    "User-Agent": "mastery-mcp/0.1.0",
  };

  if (options.json) {
    headers["Accept"] = "application/json";
  }

  const response = await fetch(url, {
    headers,
    redirect: "follow",
  });

  await extractSessionCookie(response);

  const body = await response.text();
  return { status: response.status, body };
}

export async function fetchJson<T = unknown>(path: string): Promise<T> {
  const { status, body } = await fetchTalent(path, { json: true });
  if (status !== 200) {
    throw new Error(
      `talent.shopify.io returned ${status} for ${path}: ${body.slice(0, 200)}`,
    );
  }
  return JSON.parse(body) as T;
}

export async function fetchHtml(path: string): Promise<string> {
  const { status, body } = await fetchTalent(path);
  if (status !== 200) {
    throw new Error(
      `talent.shopify.io returned ${status} for ${path}: ${body.slice(0, 200)}`,
    );
  }
  return body;
}
