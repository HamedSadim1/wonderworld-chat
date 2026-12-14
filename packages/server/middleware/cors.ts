import type { NextFunction, Request, Response } from "express";

/**
 * Origins that may call the API from a browser. `CLIENT_ORIGIN` holds one
 * origin, or several separated by commas. An empty value keeps the calls
 * same-origin.
 */
const allowedOrigins = (process.env.CLIENT_ORIGIN ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

/**
 * Answer a cross-origin call only for a known origin, and only with the
 * headers the client needs. The JWT travels in `Authorization`, so that
 * header is part of the allow list; without it the browser blocks a signed-in
 * cross-origin request.
 */
export const corsMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // The answer depends on the origin, so a cache must keep both variants.
  res.setHeader("Vary", "Origin");

  const origin = req.get("origin");
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );
    res.setHeader("Access-Control-Max-Age", "600");
  }

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  next();
};
