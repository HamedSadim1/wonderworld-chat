import type { Request, Response } from "express";
import z from "zod";
import { PROMPT_LIMITS } from "../../shared/index.js";
import { chatService } from "../services/chat.service.js";
import { readUserId } from "../middleware/auth.js";
import { logger } from "../lib/logger.js";
import { conversationIdSchema } from "../lib/schemas.js";
import { sendEvent, setSseHeaders, startHeartbeat } from "../lib/sse.js";

const chatSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(PROMPT_LIMITS.min, "Prompt is too short")
    .max(
      PROMPT_LIMITS.max,
      `Prompt is too long (max ${PROMPT_LIMITS.max} characters)`
    ),
  conversationId: conversationIdSchema,
  model: z.string().min(1).optional(),
});

export const chatController = {
  async sendMessage(req: Request, res: Response) {
    const parseResult = chatSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: parseResult.error.format() });
    }

    const { prompt, conversationId, model } = parseResult.data;

    setSseHeaders(res);
    // The model can stay quiet for a while; the heartbeat keeps the
    // connection open until its first word.
    const stopHeartbeat = startHeartbeat(res);
    res.on("close", stopHeartbeat);

    try {
      // A signed-in visitor gets their conversation tied to their Neon Auth id.
      const userId = await readUserId(req);
      await chatService.sendMessage(prompt, conversationId, res, model, userId);
    } catch (error) {
      // The details go to the log, not to the visitor.
      logger.error(
        { err: error, promptLength: prompt.length, conversationId, model },
        "Chat request failed"
      );
      if (!res.headersSent) {
        res.status(500).json({ error: "Internal Server Error" });
      } else {
        sendEvent(res, { error: "Internal Server Error" });
        res.end();
      }
    } finally {
      stopHeartbeat();
    }
  },
};
