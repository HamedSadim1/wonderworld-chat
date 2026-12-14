import type { Request, Response } from "express";
import z from "zod";
import { PROMPT_LIMITS } from "../../shared/index.js";
import { chatService } from "../services/chat.service.js";
import { readUserId } from "../middleware/auth.js";
import { logger } from "../lib/logger.js";
import { sendEvent } from "../lib/sse.js";

const chatSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(PROMPT_LIMITS.min, "Prompt is too short")
    .max(
      PROMPT_LIMITS.max,
      `Prompt is too long (max ${PROMPT_LIMITS.max} characters)`
    ),
  conversationId: z.string().uuid(),
  model: z.string().min(1).optional(),
});

export const chatController = {
  async sendMessage(req: Request, res: Response) {
    const parseResult = chatSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: parseResult.error.format() });
    }

    const { prompt, conversationId, model } = parseResult.data;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    try {
      // A signed-in visitor gets their conversation tied to their Neon Auth id.
      const userId = await readUserId(req);
      await chatService.sendMessage(prompt, conversationId, res, model, userId);
    } catch (error) {
      logger.error(
        { error, promptLength: prompt.length, conversationId, model },
        "Chat request failed"
      );
      const details = error instanceof Error ? error.message : "Unknown error";
      if (!res.headersSent) {
        res.status(500).json({ error: "Internal Server Error", details });
      } else {
        sendEvent(res, { error: "Internal Server Error", details });
        res.end();
      }
    }
  },
};
