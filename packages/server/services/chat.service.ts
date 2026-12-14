import { createHash } from "crypto";
import { existsSync } from "fs";
import fs from "fs/promises";
import path from "path";
import { LRUCache } from "lru-cache";
import type { Response } from "express";
import {
  conversationRepository,
  type ConversationMessage,
} from "../repositories/conversation.repository.js";
import { CHAT_RULES } from "../prompts/chatbox.js";
import { logger } from "../lib/logger.js";
import { config } from "../config.js";
import { withOpeningSummary } from "../lib/openings.js";
import { selectContext } from "../lib/context.js";
import { formatDayOffset } from "../lib/dates.js";
import { sendEvent } from "../lib/sse.js";
import { resolveModel, streamAnswer } from "./model.service.js";

type InstructionsCache = {
  rules: string;
  rawCityData: string;
  mtimeMs: number;
};

let instructionsCache: InstructionsCache | null = null;

/** Split an answer into pieces that keep their whitespace, so markdown stays intact. */
const toStreamParts = (text: string) => text.match(/\S+\s*/g) ?? [];

const responseCache = new LRUCache<string, string>({
  max: config.chat.maxCacheEntries,
  ttl: config.chat.cacheTtlMs,
  updateAgeOnGet: true,
});

// Locally the server runs from its own folder; on Vercel the function runs
// from the repository root.
const dataFileCandidates = [
  path.join(process.cwd(), "prompts", "StadAntwerpen.md"),
  path.join(process.cwd(), "packages", "server", "prompts", "StadAntwerpen.md"),
];

const dataFilePath =
  dataFileCandidates.find((file) => existsSync(file)) ?? dataFileCandidates[0]!;

const getInstructions = async (): Promise<InstructionsCache> => {
  const stats = await fs.stat(dataFilePath);

  if (instructionsCache && instructionsCache.mtimeMs === stats.mtimeMs) {
    return instructionsCache;
  }

  const rawCityData = await fs.readFile(dataFilePath, "utf-8");
  instructionsCache = {
    rules: CHAT_RULES,
    rawCityData,
    mtimeMs: stats.mtimeMs,
  };
  logger.info("Loaded the city data file");
  return instructionsCache;
};

const getDateNote = () =>
  [
    `Vandaag is het ${formatDayOffset(0)}. Morgen is het ${formatDayOffset(1)}.`,
    "De samengevatte openingsuren hierboven noemen per loket de dag en het uur. Gebruik die lijst voor vragen over vandaag, morgen of overmorgen en noem de dag in je antwoord.",
    'Voorbeeld: staat er bij "morgen, maandag" een loket met 8–16? Antwoord dan: "Ja, morgen is het loket open van 8 tot 16 uur." Staat het bij "gesloten"? Antwoord dan: "Nee, morgen is het loket gesloten."',
  ].join("\n");

const getCacheKey = (prompt: string, instructions: string, model: string) => {
  const version = createHash("sha1")
    .update(instructions)
    .digest("hex")
    .slice(0, 12);
  // The model is part of the key: two models give different answers.
  return `${version}:${model}:${prompt.trim().toLowerCase()}`;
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
    model?: string,
    userId?: string | null
  ): Promise<void> {
    const instructions = await getInstructions();
    // The day summary depends on today's date, so build it per request.
    const cityInfo = withOpeningSummary(instructions.rawCityData);
    const context = selectContext(cityInfo, prompt);
    const systemPrompt = `${instructions.rules.replace(
      "{{cityInfo}}",
      context
    )}\n\n${getDateNote()}`;
    const conversation =
      await conversationRepository.getMessages(conversationId);

    const history = conversation.slice(-config.chat.maxHistoryMessages);
    const modelName = await resolveModel(model);
    const cacheKey = getCacheKey(prompt, systemPrompt, modelName);

    const cached = responseCache.get(cacheKey);
    if (cached && history.length === 0) {
      logger.info({ prompt, conversationId }, "Cache hit for prompt");

      // Play the cached answer back at a reading pace, so it looks the same as
      // a fresh answer.
      for (const part of toStreamParts(cached)) {
        if (res.writableEnded) break;
        sendEvent(res, { chunk: part });
        await new Promise((resolve) => setTimeout(resolve, 12));
      }

      // A replayed answer is still part of the conversation, so store it too.
      await conversationRepository.setMessages(
        conversationId,
        [
          ...history,
          { role: "user", content: prompt },
          { role: "assistant", content: cached },
        ],
        userId
      );

      if (!res.writableEnded) {
        sendEvent(res, { done: true });
        res.end();
      }
      return;
    }

    const payload = buildPayload(systemPrompt, history, prompt);

    // Stop the generation when the visitor closes the page or asks a new
    // question. Without this, an aborted request keeps the model busy and the
    // next question waits behind it.
    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, config.ollama.timeoutMs);

    const onClientGone = () => {
      if (!res.writableEnded) controller.abort();
    };
    res.on("close", onClientGone);

    const cleanup = () => {
      clearTimeout(timeoutId);
      res.off("close", onClientGone);
    };

    let fullResponse = "";

    try {
      await streamAnswer({
        messages: payload,
        model: modelName,
        signal: controller.signal,
        onChunk: (chunk) => {
          fullResponse += chunk;
          if (!res.writableEnded) sendEvent(res, { chunk });
        },
      });
    } catch (error) {
      cleanup();

      if (controller.signal.aborted && !timedOut) {
        logger.info(
          { conversationId },
          "Client left while the answer streamed"
        );
        if (!res.writableEnded) res.end();
        return;
      }

      const message = timedOut
        ? `The model did not answer within ${config.ollama.timeoutMs}ms.`
        : error instanceof Error && error.message
          ? error.message
          : "The answer stopped early";
      // `err` makes the logger print the message and the cause; a plain
      // `error` key showed up as an empty object.
      logger.error({ err: error }, "Streaming the answer failed");

      if (!res.writableEnded) {
        sendEvent(res, { error: message });
        res.end();
      }
      return;
    }

    cleanup();

    const assistantMessage: ConversationMessage = {
      role: "assistant",
      content: fullResponse.trim(),
    };

    await conversationRepository.setMessages(
      conversationId,
      [...history, { role: "user", content: prompt }, assistantMessage],
      userId
    );

    if (fullResponse.trim() && history.length === 0) {
      responseCache.set(cacheKey, fullResponse.trim());
      logger.info({ prompt, conversationId }, "Cached response for prompt");
    }

    sendEvent(res, { done: true });
    res.end();
  },
};
