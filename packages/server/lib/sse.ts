import type { Response } from "express";

/**
 * Write one server-sent event and push it out without waiting for the buffer,
 * so the browser shows each piece the moment the model writes it.
 */
export const sendEvent = (res: Response, data: unknown): void => {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
  (res as Response & { flush?: () => void }).flush?.();
};

/**
 * Headers an event stream needs. A proxy must not buffer or transform the
 * body, or the answer arrives in one piece at the end.
 */
export const setSseHeaders = (res: Response): void => {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("X-Accel-Buffering", "no");
  res.setHeader("Connection", "keep-alive");
};

/**
 * A model can take a minute before its first word. A comment line every 15
 * seconds keeps the connection open through a proxy, and the browser ignores
 * it. Returns the function that stops the timer.
 */
export const startHeartbeat = (
  res: Response,
  intervalMs = 15_000
): (() => void) => {
  const timer = setInterval(() => {
    if (res.writableEnded) return;
    res.write(": ping\n\n");
  }, intervalMs);

  // Never let the timer keep a serverless process alive.
  timer.unref?.();

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
  };
};
