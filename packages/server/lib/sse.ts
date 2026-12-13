import type { Response } from "express";

/**
 * Write one server-sent event and push it out without waiting for the buffer,
 * so the browser shows each piece the moment the model writes it.
 */
export const sendEvent = (res: Response, data: unknown): void => {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
  (res as Response & { flush?: () => void }).flush?.();
};
