import dotenv from "dotenv";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import helmet from "helmet";
import { API_ROUTES } from "../shared/index.js";
import router from "./routes.js";
import { apiRateLimiter, chatRateLimiter } from "./middleware/rateLimiter.js";
import { correlationIdMiddleware } from "./middleware/correlationId.js";
import { corsMiddleware } from "./middleware/cors.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { logger } from "./lib/logger.js";
import { closePool } from "./db/client.js";
import { config } from "./config.js";

dotenv.config();

const app = express();

// Vercel puts exactly one proxy in front of the function, so one hop is the
// real client. `true` would let a client forge its own address and slip past
// the rate limit.
app.set("trust proxy", 1);
app.disable("x-powered-by");
// An ETag on a JSON answer only invites a conditional request that saves
// nothing, and it leaks whether a conversation changed.
app.disable("etag");

// Security headers for a JSON API: no page is served here, so the content
// policy is off, and the responses may be read from another origin.
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: false,
  })
);

app.use(corsMiddleware);
app.use(express.json({ limit: "10kb" }));
app.use(correlationIdMiddleware);

/** A conversation and a health answer are never worth a browser cache. */
const noStore = (req: Request, res: Response, next: NextFunction): void => {
  res.setHeader("Cache-Control", "no-store");
  next();
};

app.use("/api", noStore);
app.use("/api", apiRateLimiter);
app.use(API_ROUTES.chat, chatRateLimiter);

/** A model answer takes seconds by nature; only a much longer wait is news. */
const SLOW_REQUEST_MS = 2_000;
const SLOW_MODEL_REQUEST_MS = 20_000;
const modelRoutes: ReadonlySet<string> = new Set([
  API_ROUTES.chat,
  API_ROUTES.export,
]);

app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on("finish", () => {
    const durationMs = Date.now() - start;
    const details = {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs,
    };

    const slowLimit = modelRoutes.has(req.path)
      ? SLOW_MODEL_REQUEST_MS
      : SLOW_REQUEST_MS;

    // The browser asks for health every 30 seconds; that is not news.
    if (durationMs > slowLimit) {
      logger.warn(details, "Slow request");
    } else if (req.path === API_ROUTES.health) {
      logger.debug(details, "request completed");
    } else {
      logger.info(details, "request completed");
    }
  });
  next();
});

app.use(router);
app.use(notFound);
app.use(errorHandler);

// Vercel needs the app itself; only a local server listens on a port.
if (!process.env.VERCEL) {
  const server = app.listen(config.port, () => {
    logger.info({ port: config.port }, "Server started");
  });

  // A request line that never completes must not hold a socket forever.
  server.headersTimeout = 10_000;
  server.requestTimeout = 30_000;

  const shutdown = (signal: string) => {
    logger.info({ signal }, "Stopping the server");
    server.close(() => {
      void closePool().finally(() => process.exit(0));
    });
    // A stuck connection must not block the exit.
    setTimeout(() => process.exit(0), 5_000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

export default app;
