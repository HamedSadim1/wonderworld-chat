import dotenv from "dotenv";
import express from "express";
import { API_ROUTES } from "../shared/index.js";
import router from "./routes.js";
import { chatRateLimiter } from "./middleware/rateLimiter.js";
import { correlationIdMiddleware } from "./middleware/correlationId.js";
import { logger } from "./lib/logger.js";
import { config } from "./config.js";

dotenv.config();

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "10kb" }));

// The client may live on another domain, for example on Vercel while the API
// runs as its own project. An empty value keeps the calls same-origin.
const clientOrigin = process.env.CLIENT_ORIGIN?.trim();

if (clientOrigin) {
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", clientOrigin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");

    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }

    next();
  });
}

app.use(correlationIdMiddleware);
app.use(API_ROUTES.chat, chatRateLimiter);

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    logger.info(
      {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs: duration,
        userAgent: req.get("user-agent"),
      },
      "request completed"
    );
  });
  next();
});

app.use(router);

// Vercel needs the app itself; only a local server listens on a port.
if (!process.env.VERCEL) {
  app.listen(config.port, () => {
    logger.info({ port: config.port }, "Server started");
  });
}

export default app;
