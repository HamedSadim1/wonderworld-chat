import { rateLimit } from "express-rate-limit";
import { logger } from "../lib/logger.js";
import { config } from "../config.js";

/** Both limits answer the same way; only the ceiling and the log differ. */
const createLimiter = (max: number, logMessage: string) =>
  rateLimit({
    windowMs: config.rateLimit.windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests, please try again later." },
    handler: (req, res, _next, options) => {
      logger.warn({ ip: req.ip, path: req.path }, logMessage);
      res.setHeader("Retry-After", String(Math.ceil(options.windowMs / 1000)));
      res.status(options.statusCode).json(options.message);
    },
  });

/** Every route behind `/api` shares this ceiling. */
export const apiRateLimiter = createLimiter(
  config.rateLimit.apiMax,
  "API rate limit exceeded"
);

/**
 * Answering and exporting cost a model call or a bucket write, so those two
 * routes have a much lower ceiling than the rest.
 */
export const chatRateLimiter = createLimiter(
  config.rateLimit.max,
  "Rate limit exceeded"
);
