import { createRealtime, rawSql } from "@neon/realtime/server";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";

export type LiveMessageRow = {
  id: string;
  role: string;
  content: string;
  created_at: string;
};

let server: ReturnType<typeof createRealtime> | null = null;

/** True when the branch secret and URL from `neon deploy` are present. */
export const isRealtimeEnabled = (): boolean =>
  Boolean(config.neon.realtimeSecret && config.neon.realtimeUrl);

/** The branch database name, from the setting or from DATABASE_URL. */
const databaseName = (): string => {
  if (config.neon.realtimeDatabase) return config.neon.realtimeDatabase;
  try {
    const path = new URL(config.neon.databaseUrl).pathname.replace(/^\//, "");
    if (path) return path;
  } catch {
    // A missing or odd URL falls back to the default below.
  }
  return "neondb";
};

const getServer = (): ReturnType<typeof createRealtime> => {
  if (!server) {
    server = createRealtime({
      secret: config.neon.realtimeSecret,
      db: databaseName(),
    });
    logger.info("Realtime capability issuer is ready");
  }
  return server;
};

/**
 * Seal a read-only query for one conversation. The client cannot change the
 * SQL or its parameters; it only receives the rows this query returns.
 */
export const sealConversationQuery = async (conversationId: string) => {
  const query = rawSql<LiveMessageRow>(
    `SELECT id::text AS id, role, content, created_at::text AS created_at
     FROM messages
     WHERE conversation_id = $1
     ORDER BY id ASC
     LIMIT 100`,
    [conversationId]
  );

  return getServer().seal({ query });
};
