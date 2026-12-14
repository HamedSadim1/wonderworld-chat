import path from "path";
import dotenv from "dotenv";
import z from "zod";
import { DEFAULT_MODEL } from "../shared/index.js";

// Load .env before the schema reads process.env. `neon deploy` writes the Neon
// services into the repository root, and a local server starts in its own
// package folder, so both places are read. Existing values win.
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });

const normalizeBaseUrl = (url: string): string => url.replace(/\/$/, "");

const preprocessNumber = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((value) => {
    if (value === undefined || value === "") return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }, schema);

const configSchema = z.object({
  port: preprocessNumber(z.number().int().positive().default(3000)),
  nodeEnv: z.enum(["development", "production", "test"]).default("development"),

  ollama: z.object({
    baseUrl: z
      .string()
      .url()
      .default("http://localhost:11434")
      .transform(normalizeBaseUrl),
    model: z.string().default(DEFAULT_MODEL),
    temperature: preprocessNumber(z.number().default(0.1)),
    maxTokens: preprocessNumber(z.number().int().positive().default(900)),
    timeoutMs: preprocessNumber(z.number().int().positive().default(300000)),
  }),

  llm: z.object({
    provider: z.enum(["ollama", "openai", "neon"]).default("ollama"),
    baseUrl: z
      .string()
      .url()
      .default("https://text.pollinations.ai/openai")
      .transform(normalizeBaseUrl),
    model: z.string().default("openai-fast"),
    apiKey: z.string().default(""),
  }),

  chat: z.object({
    maxHistoryMessages: preprocessNumber(
      z.number().int().positive().default(10)
    ),
    maxStoredMessages: preprocessNumber(
      z.number().int().positive().default(50)
    ),
    maxConversations: preprocessNumber(
      z.number().int().positive().default(1000)
    ),
    cacheTtlMs: preprocessNumber(
      z
        .number()
        .int()
        .positive()
        .default(1000 * 60 * 60)
    ),
    maxCacheEntries: preprocessNumber(
      z.number().int().positive().default(1000)
    ),
  }),

  // Neon services. `neon deploy` writes these names into the environment.
  neon: z.object({
    databaseUrl: z.string().default(""),
    authBaseUrl: z
      .string()
      .default("")
      .transform((url) => url.replace(/\/$/, "")),
    authJwksUrl: z.string().default(""),
    aiGatewayUrl: z
      .string()
      .default("")
      .transform((url) => url.replace(/\/$/, "")),
    aiGatewayToken: z.string().default(""),
    branchId: z.string().default(""),
    functionHostSuffix: z.string().default(""),
    realtimeUrl: z.string().default(""),
    realtimeSecret: z.string().default(""),
    realtimeDatabase: z.string().default(""),
    storage: z.object({
      endpoint: z
        .string()
        .default("")
        .transform((url) => url.replace(/\/$/, "")),
      region: z.string().default(""),
      bucket: z.string().default("uploads"),
      accessKeyId: z.string().default(""),
      secretAccessKey: z.string().default(""),
    }),
  }),

  rateLimit: z.object({
    windowMs: preprocessNumber(
      z
        .number()
        .int()
        .positive()
        .default(60 * 1000)
    ),
    /** Chat and export: a model call or a bucket write per request. */
    max: preprocessNumber(z.number().int().positive().default(20)),
    /** Every API route together, including health and history. */
    apiMax: preprocessNumber(z.number().int().positive().default(120)),
  }),

  logging: z.object({
    level: z
      .enum(["trace", "debug", "info", "warn", "error", "fatal", "silent"])
      .default("info"),
    pretty: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
  }),
});

export type Config = z.infer<typeof configSchema>;

export const config: Config = configSchema.parse({
  port: process.env.PORT,
  nodeEnv: process.env.NODE_ENV,

  ollama: {
    baseUrl: process.env.OLLAMA_BASE_URL,
    model: process.env.OLLAMA_MODEL,
    temperature: process.env.OLLAMA_TEMPERATURE,
    maxTokens: process.env.OLLAMA_MAX_TOKENS,
    timeoutMs: process.env.OLLAMA_TIMEOUT_MS,
  },

  llm: {
    provider:
      (process.env.LLM_PROVIDER as "ollama" | "openai" | "neon" | undefined) ??
      undefined,
    baseUrl: process.env.LLM_BASE_URL,
    model: process.env.LLM_MODEL,
    apiKey: process.env.LLM_API_KEY,
  },

  chat: {
    maxHistoryMessages: process.env.MAX_HISTORY_MESSAGES,
    maxStoredMessages: process.env.MAX_STORED_MESSAGES,
    maxConversations: process.env.MAX_CONVERSATIONS,
    cacheTtlMs: process.env.CACHE_TTL_MS,
    maxCacheEntries: process.env.MAX_CACHE_ENTRIES,
  },

  neon: {
    databaseUrl: process.env.DATABASE_URL,
    authBaseUrl: process.env.NEON_AUTH_BASE_URL,
    authJwksUrl: process.env.NEON_AUTH_JWKS_URL,
    aiGatewayUrl: process.env.NEON_AI_GATEWAY_BASE_URL,
    aiGatewayToken: process.env.NEON_AI_GATEWAY_TOKEN,
    branchId: process.env.NEON_BRANCH_ID,
    functionHostSuffix: process.env.NEON_FUNCTION_HOST_SUFFIX,
    realtimeUrl: process.env.NEON_REALTIME_URL,
    realtimeSecret: process.env.NEON_REALTIME_SECRET,
    realtimeDatabase: process.env.NEON_REALTIME_DATABASE,
    storage: {
      endpoint: process.env.AWS_ENDPOINT_URL_S3,
      region: process.env.AWS_REGION,
      bucket: process.env.NEON_STORAGE_BUCKET,
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  },

  rateLimit: {
    windowMs: process.env.RATE_LIMIT_WINDOW_MS,
    max: process.env.RATE_LIMIT_MAX,
    apiMax: process.env.RATE_LIMIT_API_MAX,
  },

  logging: {
    level: process.env.LOG_LEVEL,
    pretty: process.env.LOG_PRETTY,
  },
});
