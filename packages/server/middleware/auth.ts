import type { Request } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

const getKeySet = (): ReturnType<typeof createRemoteJWKSet> => {
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(config.neon.authJwksUrl));
  }
  return jwks;
};

export const isAuthEnabled = (): boolean =>
  Boolean(config.neon.authJwksUrl && config.neon.authBaseUrl);

/**
 * The branch signs its tokens with the bare origin as issuer, while the auth
 * base URL also holds the database and `/auth` path.
 */
const issuer = (): string => new URL(config.neon.authBaseUrl).origin;

/**
 * Read the Neon Auth session token from the request. The token is a JWT that
 * the branch signs, so the server can check it without a database call.
 * Returns null when the request carries no usable token.
 */
export const readUserId = async (req: Request): Promise<string | null> => {
  if (!isAuthEnabled()) return null;

  const header = req.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;

  try {
    const { payload } = await jwtVerify(
      header.slice("Bearer ".length),
      getKeySet(),
      { issuer: issuer(), audience: issuer() }
    );
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch (error) {
    logger.warn({ error: (error as Error).message }, "Rejected an auth token");
    return null;
  }
};
