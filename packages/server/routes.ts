import express, { type Request, type Response } from "express";
import z from "zod";
import { API_ROUTES } from "../shared/index.js";
import { chatController } from "./controllers/chat.controller.js";
import { logger } from "./lib/logger.js";
import { config } from "./config.js";
import { isModelReachable, listModels } from "./services/model.service.js";
import {
  conversationRepository,
  conversationStorage,
} from "./repositories/conversation.repository.js";
import {
  exportConversation,
  isStorageEnabled,
} from "./services/storage.service.js";
import {
  callHelloFunction,
  isFunctionHostConfigured,
} from "./services/neon-function.service.js";
import {
  isRealtimeEnabled,
  sealConversationQuery,
} from "./services/realtime.service.js";
import { isAuthEnabled, readUserId } from "./middleware/auth.js";
import { chatRateLimiter } from "./middleware/rateLimiter.js";

const router = express.Router();
const conversationIdSchema = z.string().uuid();

/**
 * Read the conversation id from `?id=`. The hosting only forwards one path
 * segment to the API function, so the id travels as a query value.
 */
const parseConversationId = (req: Request, res: Response): string | null => {
  const parsed = conversationIdSchema.safeParse(req.query.id);
  if (!parsed.success) {
    res.status(400).json({ error: "id must be a UUID" });
    return null;
  }
  return parsed.data;
};

router.get("/", (req: Request, res: Response) => {
  res.send("Hello from the server");
});

router.get("/api/hello", (req: Request, res: Response) => {
  res.json({ message: "Hello from the API" });
});

router.get(API_ROUTES.health, async (req: Request, res: Response) => {
  if (await isModelReachable()) {
    res.json({
      status: "UP",
      model: "reachable",
      provider: config.llm.provider,
      database: conversationStorage,
    });
    return;
  }

  logger.error("Health check failed");
  res.status(503).json({
    status: "DOWN",
    model: "unreachable",
    error: "The model is not reachable",
  });
});

router.get(API_ROUTES.models, async (req: Request, res: Response) => {
  try {
    const models = await listModels();
    res.json({ models });
  } catch (error) {
    logger.error(error, "Could not list models");
    res
      .status(503)
      .json({ models: [], error: "The model list is unavailable" });
  }
});

router.post(API_ROUTES.chat, chatController.sendMessage);

// The stored transcript, so a reload shows the conversation again.
router.get(API_ROUTES.history, async (req: Request, res: Response) => {
  const conversationId = parseConversationId(req, res);
  if (!conversationId) return;

  try {
    const messages = await conversationRepository.getMessages(conversationId);
    res.json({ conversationId, messages });
  } catch (error) {
    logger.error({ error, conversationId }, "Reading the transcript failed");
    res.status(502).json({ error: "Could not read the conversation" });
  }
});

// Neon Auth: prove which user a session token belongs to.
router.get(API_ROUTES.authSession, async (req: Request, res: Response) => {
  if (!isAuthEnabled()) {
    res.status(503).json({ error: "Neon Auth is not configured" });
    return;
  }

  const userId = await readUserId(req);
  if (!userId) {
    res.status(401).json({ error: "No valid session token", userId: null });
    return;
  }

  res.json({ userId });
});

// Neon Object Storage: write the transcript to the branch bucket and return a
// signed download link.
// Writing to the bucket costs storage, so it shares the chat limit.
router.get(
  API_ROUTES.export,
  chatRateLimiter,
  async (req: Request, res: Response) => {
    const conversationId = parseConversationId(req, res);
    if (!conversationId) return;

    if (!isStorageEnabled()) {
      res.status(503).json({ error: "Neon object storage is not configured" });
      return;
    }

    try {
      const messages = await conversationRepository.getMessages(conversationId);
      if (messages.length === 0) {
        res.status(404).json({ error: "No conversation with that id" });
        return;
      }

      const { url, key } = await exportConversation(conversationId, messages);
      res.json({ conversationId, key, url });
    } catch (error) {
      logger.error(
        { error, conversationId },
        "Exporting the conversation failed"
      );
      res.status(502).json({ error: "Could not write the transcript" });
    }
  }
);

// Neon Realtime: hand the browser a sealed query for one conversation.
router.post(API_ROUTES.live, async (req: Request, res: Response) => {
  const conversationId = parseConversationId(req, res);
  if (!conversationId) return;

  if (!isRealtimeEnabled()) {
    res.status(503).json({ error: "Neon Realtime is not configured" });
    return;
  }

  try {
    const sealed = await sealConversationQuery(conversationId);
    res.json({ conversationId, url: config.neon.realtimeUrl, query: sealed });
  } catch (error) {
    logger.error({ error, conversationId }, "Sealing the live query failed");
    res.status(502).json({ error: "Could not create a live query" });
  }
});

// Neon Functions: call the deployed `hello` function next to the database.
router.get(API_ROUTES.neonFunction, async (req: Request, res: Response) => {
  if (!isFunctionHostConfigured()) {
    res.status(503).json({ error: "No Neon Function host is configured" });
    return;
  }

  try {
    const result = await callHelloFunction();
    res.json(result);
  } catch (error) {
    logger.error({ error }, "Calling the Neon Function failed");
    res.status(502).json({ error: "The Neon Function did not answer" });
  }
});

export default router;
