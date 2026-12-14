import rateLimit from "express-rate-limit";
import { logger } from "../lib/logger.js";
import { config } from "../config.js";

/** Every route behind `/api` shares this ceiling. */
export const apiRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.apiMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
  handler: (req, res, _next, options) => {
    logger.warn({ ip: req.ip, path: req.path }, "API rate limit exceeded");
    res.setHeader("Retry-After", String(Math.ceil(options.windowMs / 1000)));
    res.status(options.statusCode).json(options.message);
  },
});

/**
 * Answering and exporting cost a model call or a bucket write, so those two
 * routes have a much lower ceiling than the rest.
 */
export const chatRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
  handler: (req, res, _next, options) => {
    logger.warn({ ip: req.ip, path: req.path }, "Rate limit exceeded");
    res.setHeader("Retry-After", String(Math.ceil(options.windowMs / 1000)));
    res.status(options.statusCode).json(options.message);
  },
});
