import express, { type Request, type Response } from "express";
import { API_ROUTES } from "@shared";
import { chatController } from "./controllers/chat.controller";
import { logger } from "./lib/logger";
import { config } from "./config";
import { listModels } from "./services/ollama.service";

const OLLAMA_BASE_URL = config.ollama.baseUrl;

const router = express.Router();

router.get("/", (req: Request, res: Response) => {
  res.send("Hello from the server");
});

router.get("/api/hello", (req: Request, res: Response) => {
  res.json({ message: "Hello from the API" });
});

router.get(API_ROUTES.health, async (req: Request, res: Response) => {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) throw new Error("Ollama health check failed");
    res.json({ status: "UP", ollama: "reachable" });
  } catch (error) {
    logger.error(error, "Health check failed");
    res.status(503).json({
      status: "DOWN",
      ollama: "unreachable",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

router.get(API_ROUTES.models, async (req: Request, res: Response) => {
  try {
    const models = await listModels();
    res.json({ models });
  } catch (error) {
    logger.error(error, "Could not list models");
    res.status(503).json({ models: [], error: "Ollama is not reachable" });
  }
});

router.post(API_ROUTES.chat, chatController.sendMessage);

export default router;
