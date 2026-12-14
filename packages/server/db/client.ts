import { Pool } from "pg";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";

/**
 * One pool for the whole process. On Vercel the pool is handed to the
 * platform, so it can keep connections between requests. `pg` is the driver
 * the Neon docs advise for Vercel and for long-running Node handlers.
 */
let pool: Pool | null = null;
let schemaReady: Promise<void> | null = null;

/**
 * `pg` warns that `sslmode=require` gets a weaker meaning in its next major
 * version. Read the mode here, turn it into the strict setting the driver uses
 * today, and hand `pg` a URL without `sslmode`, so the connection keeps
 * checking the certificate and the warning stays away.
 */
const readConnection = (
  url: string
): {
  connectionString: string;
  ssl?: false | { rejectUnauthorized: boolean };
} => {
  if (!url) return { connectionString: url };

  const parsed = new URL(url);
  const mode = parsed.searchParams.get("sslmode");
  if (!mode) return { connectionString: url };

  parsed.searchParams.delete("sslmode");
  const connectionString = parsed.toString();

  // No TLS at all, the same as before.
  if (mode === "disable" || mode === "allow") {
    return { connectionString, ssl: false };
  }

  // prefer, require and verify-ca all check the certificate today.
  return {
    connectionString,
    ssl: { rejectUnauthorized: mode !== "no-verify" },
  };
};

/** True when a Neon Postgres URL is configured. */
export const isDatabaseEnabled = (): boolean =>
  config.neon.databaseUrl.length > 0;

export const getPool = (): Pool => {
  if (!pool) {
    pool = new Pool({
      ...readConnection(config.neon.databaseUrl),
      // Each function instance keeps its own small pool. A big pool times
      // many instances exhausts the branch connection limit, so keep it low
      // and let an idle connection go quickly (Vercel's advice).
      max: 3,
      idleTimeoutMillis: 5_000,
      connectionTimeoutMillis: 10_000,
      // A query may not hold a connection until the function times out.
      statement_timeout: 8_000,
      query_timeout: 8_000,
      keepAlive: true,
      maxLifetimeSeconds: 1_800,
      application_name: "stad-antwerpen",
      // A serverless instance may exit as soon as it is idle.
      allowExitOnIdle: true,
    });
    pool.on("error", (error) =>
      logger.error({ err: error }, "Database pool error")
    );
  }
  return pool;
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS conversations (
  id text PRIMARY KEY,
  user_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id bigserial PRIMARY KEY,
  conversation_id text NOT NULL
    REFERENCES conversations (id) ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS messages_conversation_idx
  ON messages (conversation_id, id);
`;

const createSchema = async (): Promise<void> => {
  await getPool().query(SCHEMA);
  logger.info("Conversation tables are ready");
};

/** Create the tables once per process; the statements are idempotent. */
export const ensureSchema = (): Promise<void> => {
  if (!isDatabaseEnabled()) return Promise.resolve();
  schemaReady ??= createSchema().catch((error) => {
    schemaReady = null;
    throw error;
  });
  return schemaReady;
};

export const closePool = async (): Promise<void> => {
  if (!pool) return;
  await pool.end();
  pool = null;
  schemaReady = null;
};
