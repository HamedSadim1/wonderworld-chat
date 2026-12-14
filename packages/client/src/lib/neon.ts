import { createAuthClient } from "@neon/auth";

/** The branch Auth URL, for example https://ep-xxx.neonauth.aws.neon.tech/x/auth */
const authUrl = (import.meta.env.VITE_NEON_AUTH_URL ?? "").replace(/\/$/, "");

/** True when the build has a Neon Auth URL, so the account button can work. */
export const isAuthConfigured = authUrl.length > 0;

export const authClient = isAuthConfigured ? createAuthClient(authUrl) : null;

/**
 * A short-lived JWT for the API. The server checks it against the branch
 * JWKS, so it can tie a conversation to a user without a database call.
 */
/**
 * Ask the branch Auth service for a short-lived JWT. The session cookie lives
 * on the Auth domain, so the request carries credentials. Without a session
 * the call returns an error and the request goes out without a token.
 */
export const getAuthHeaders = async (): Promise<Record<string, string>> => {
  if (!isAuthConfigured) return {};

  try {
    const response = await fetch(`${authUrl}/token`, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return {};

    const body = (await response.json()) as { token?: string };
    return body.token ? { Authorization: `Bearer ${body.token}` } : {};
  } catch {
    return {};
  }
};
