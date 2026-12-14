import type { NextFunction, Request, Response } from "express";
import { logger } from "../lib/logger.js";
import { config } from "../config.js";

/** Every unknown path answers in JSON, never as an HTML error page. */
export const notFound = (req: Request, res: Response): void => {
  res.status(404).json({ error: "Not found", path: req.path });
};

/**
 * One place for a failure that no route caught. The client gets a short
 * message and the correlation id; the details stay in the log.
 */
export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (res.headersSent) {
    // A stream already started; the route closes it itself.
    next(error);
    return;
  }

  logger.error(
    { err: error, method: req.method, path: req.path },
    "Unhandled request error"
  );

  const message =
    config.nodeEnv === "production"
      ? "Internal Server Error"
      : error instanceof Error
        ? error.message
        : "Internal Server Error";

  res.status(500).json({
    error: message,
    correlationId: res.getHeader("x-correlation-id"),
  });
};
