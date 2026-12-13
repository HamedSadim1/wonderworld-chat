import { createHash } from "crypto";
import fs from "fs/promises";
import path from "path";
import { LRUCache } from "lru-cache";
import type { Response } from "express";
import {
  conversationRepository,
  type ConversationMessage,
} from "../repositories/conversation.repository";
import template from "../prompts/chatbox.txt";
import { logger } from "../lib/logger";
import { config } from "../config";
import { resolveModel } from "./ollama.service";
import { withOpeningSummary } from "../lib/openings";
import { selectContext } from "../lib/context";

type InstructionsCache = {
  rules: string;
  rawCityData: string;
  mtimeMs: number;
};

let instructionsCache: InstructionsCache | null = null;

interface OllamaResponse {
  message?: {
    role?: string;
    content?: string;
  };
  done?: boolean;
  error?: string;
}

const responseCache = new LRUCache<string, string>({
  max: config.chat.maxCacheEntries,
  ttl: config.chat.cacheTtlMs,
  updateAgeOnGet: true,
});

const dataFilePath = path.join(__dirname, "..", "prompts", "StadAntwerpen.md");

const getInstructions = async (): Promise<InstructionsCache> => {
  const stats = await fs.stat(dataFilePath);

  if (instructionsCache && instructionsCache.mtimeMs === stats.mtimeMs) {
    return instructionsCache;
  }

  const rawCityData = await fs.readFile(dataFilePath, "utf-8");
  instructionsCache = {
    rules: template,
    rawCityData,
    mtimeMs: stats.mtimeMs,
  };
  logger.info("Loaded the city data file");
  return instructionsCache;
};

const formatDay = (offsetDays: number) =>
  new Intl.DateTimeFormat("nl-BE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Brussels",
  }).format(new Date(Date.now() + offsetDays * 86_400_000));

const getDateNote = () =>
  [
    `Vandaag is het ${formatDay(0)}. Morgen is het ${formatDay(1)}.`,
    "De samengevatte openingsuren hierboven noemen per loket de dag en het uur. Gebruik die lijst voor vragen over vandaag, morgen of overmorgen en noem de dag in je antwoord.",
    'Voorbeeld: staat er bij "morgen, maandag" een loket met 8–16? Antwoord dan: "Ja, morgen is het loket open van 8 tot 16 uur." Staat het bij "gesloten"? Antwoord dan: "Nee, morgen is het loket gesloten."',
  ].join("\n");

const getCacheKey = (prompt: string, instructions: string) => {
  const version = createHash("sha1")
    .update(instructions)
    .digest("hex")
    .slice(0, 12);
  return `${version}:${prompt.trim().toLowerCase()}`;
};

const sendSSE = (res: Response, data: unknown) => {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
  (res as Response & { flush?: () => void }).flush?.();
};

const buildPayload = (
  instructions: string,
  history: ConversationMessage[],
  prompt: string
): ConversationMessage[] => [
  { role: "system", content: instructions },
  ...history,
  { role: "user", content: prompt },
];

export const chatService = {
  async sendMessage(
    prompt: string,
    conversationId: string,
    res: Response,
    model?: string
  ): Promise<void> {
    const instructions = await getInstructions();
    // The day summary depends on today's date, so build it per request.
    const cityInfo = withOpeningSummary(instructions.rawCityData);
    const context = selectContext(cityInfo, prompt);
    const systemPrompt = `${instructions.rules.replace(
      "{{cityInfo}}",
      context
    )}\n\n${getDateNote()}`;
    const conversation = conversationRepository.getMessages(conversationId);

    const history = conversation.slice(-config.chat.maxHistoryMessages);

    const cached = responseCache.get(getCacheKey(prompt, systemPrompt));
    if (cached && history.length === 0) {
      logger.info({ prompt, conversationId }, "Cache hit for prompt");
      sendSSE(res, { chunk: cached });
      sendSSE(res, { done: true });
      res.end();
      return;
    }

    const payload = buildPayload(systemPrompt, history, prompt);
    const modelName = await resolveModel(model);

    const ollamaBody = {
      model: modelName,
      messages: payload,
      stream: false,
      // Keep the model in memory between questions; loading a large model
      // takes minutes on a laptop.
      keep_alive: "30m",
      options: {
        temperature: config.ollama.temperature,
        num_predict: config.ollama.maxTokens,
        // The city data file is large; 4096 tokens leaves too little room
        // for a full answer and cuts lists off.
        num_ctx: 8192,
      },
    };

    let ollamaResponse: globalThis.Response;
    try {
      ollamaResponse = await fetch(`${config.ollama.baseUrl}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Connection: "close",
        },
        body: JSON.stringify(ollamaBody),
        signal: AbortSignal.timeout(config.ollama.timeoutMs),
      });
    } catch (error) {
      const isTimeout =
        (error instanceof DOMException && error.name === "TimeoutError") ||
        (error instanceof Error && error.name === "TimeoutError");
      const message = isTimeout
        ? `Ollama timed out after ${config.ollama.timeoutMs}ms at ${config.ollama.baseUrl}. Make sure Ollama is running and the model "${modelName}" is available.`
        : `Failed to connect to Ollama at ${config.ollama.baseUrl}. Make sure Ollama is running.`;
      logger.error({ error, baseUrl: config.ollama.baseUrl }, message);
      throw new Error(message);
    }

    if (!ollamaResponse.ok) {
      const errorText = await ollamaResponse.text();
      const error = new Error(
        `Ollama request failed (${ollamaResponse.status} ${ollamaResponse.statusText}): ${errorText}`
      );
      logger.error(error, "Ollama request failed");
      throw error;
    }

    let fullResponse = "";
    try {
      const data = (await ollamaResponse.json()) as OllamaResponse;
      const content = data.message?.content ?? "";
      fullResponse = content;
      if (content) {
        sendSSE(res, { chunk: content });
      }
    } catch (parseError) {
      logger.warn({ parseError }, "Failed to parse Ollama response");
      sendSSE(res, { error: "Failed to parse Ollama response" });
      res.end();
      return;
    }

    const assistantMessage: ConversationMessage = {
      role: "assistant",
      content: fullResponse.trim(),
    };

    conversationRepository.setMessages(conversationId, [
      ...history,
      { role: "user", content: prompt },
      assistantMessage,
    ]);

    if (fullResponse.trim() && history.length === 0) {
      responseCache.set(getCacheKey(prompt, systemPrompt), fullResponse.trim());
      logger.info({ prompt, conversationId }, "Cached response for prompt");
    }

    sendSSE(res, { done: true });
    res.end();
  },
};
