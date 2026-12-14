import { config } from "../config.js";
import { logger } from "../lib/logger.js";
import type { ConversationMessage } from "../repositories/conversation.repository.js";
import {
  listModels as listOllamaModels,
  resolveModel as resolveOllamaModel,
} from "./ollama.service.js";

export type StreamRequest = {
  messages: ConversationMessage[];
  model: string;
  signal: AbortSignal;
  onChunk: (chunk: string) => void;
};

/**
 * Read a stream line by line. The last piece often arrives without a newline,
 * so it is handled after the loop. A handler that returns false stops the read
 * and cancels the body, which ends the connection early.
 */
const readLines = async (
  response: globalThis.Response,
  onLine: (line: string) => boolean | void,
  emptyMessage: string
): Promise<void> => {
  const reader = response.body?.getReader();
  if (!reader) throw new Error(emptyMessage);

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && onLine(trimmed) === false) {
        await reader.cancel();
        return;
      }
    }
  }

  const rest = buffer.trim();
  if (rest && onLine(rest) === false) await reader.cancel();
};

const streamOllama = async ({
  messages,
  model,
  signal,
  onChunk,
}: StreamRequest): Promise<void> => {
  let response: globalThis.Response;
  try {
    response = await fetch(`${config.ollama.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Connection: "close" },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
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
      }),
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error(
      `Failed to connect to Ollama at ${config.ollama.baseUrl}. Make sure Ollama is running.`
    );
  }

  if (!response.ok) {
    throw new Error(
      `Ollama request failed (${response.status} ${response.statusText}): ${await response.text()}`
    );
  }

  await readLines(
    response,
    (line) => {
      let chunk: { message?: { content?: string }; error?: string };
      try {
        chunk = JSON.parse(line) as typeof chunk;
      } catch {
        logger.warn("Skipped a line from the Ollama stream");
        return;
      }

      if (chunk.error) throw new Error(`Ollama error: ${chunk.error}`);
      if (chunk.message?.content) onChunk(chunk.message.content);
    },
    "Ollama returned an empty response"
  );
};

/** The hosted providers answer in the OpenAI chat-completions shape. */
const isHosted = (): boolean => config.llm.provider !== "ollama";

/** The Neon AI Gateway puts chat completions under `/v1/chat/completions`. */
const completionUrl = (): string =>
  config.llm.provider === "neon"
    ? `${config.neon.aiGatewayUrl}/v1/chat/completions`
    : config.llm.baseUrl;

const apiKey = (): string =>
  config.llm.provider === "neon"
    ? config.neon.aiGatewayToken
    : config.llm.apiKey;

const streamOpenAICompatible = async ({
  messages,
  model,
  signal,
  onChunk,
}: StreamRequest): Promise<void> => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (apiKey()) {
    headers.Authorization = `Bearer ${apiKey()}`;
  }

  const response = await fetch(completionUrl(), {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      temperature: config.ollama.temperature,
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(
      `Model request failed (${response.status} ${response.statusText}): ${await response.text()}`
    );
  }

  await readLines(
    response,
    (line) => {
      if (!line.startsWith("data: ")) return;

      const payload = line.slice(6);
      if (payload === "[DONE]") return false;

      let event: {
        choices?: { delta?: { content?: string } }[];
        error?: { message?: string } | string;
      };

      try {
        event = JSON.parse(payload) as typeof event;
      } catch {
        logger.warn("Skipped a line from the model stream");
        return;
      }

      if (event.error) {
        throw new Error(
          typeof event.error === "string"
            ? event.error
            : (event.error.message ?? "The model reported an error")
        );
      }

      const content = event.choices?.[0]?.delta?.content ?? "";
      if (content) onChunk(content);
    },
    "The model returned an empty response"
  );
};

/** Stream one answer, from Ollama locally or from a hosted OpenAI-style API. */
export const streamAnswer = (request: StreamRequest): Promise<void> =>
  isHosted() ? streamOpenAICompatible(request) : streamOllama(request);

/** Whether the configured model can answer. A hosted API is probed by its first answer. */
export const isModelReachable = async (): Promise<boolean> => {
  if (isHosted()) return true;

  try {
    const response = await fetch(`${config.ollama.baseUrl}/api/tags`, {
      signal: AbortSignal.timeout(2000),
    });
    return response.ok;
  } catch {
    return false;
  }
};

const listGatewayModels = async (): Promise<string[]> => {
  const response = await fetch(`${config.neon.aiGatewayUrl}/v1/models`, {
    headers: { Authorization: `Bearer ${config.neon.aiGatewayToken}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(
      `The AI Gateway listed no models (${response.status} ${response.statusText})`
    );
  }
  const body = (await response.json()) as { data?: { id?: string }[] };
  return (body.data ?? [])
    .map((model) => model.id)
    .filter((id): id is string => Boolean(id));
};

export const listModels = async (): Promise<string[]> => {
  if (config.llm.provider === "neon") return listGatewayModels();
  return config.llm.provider === "openai"
    ? [config.llm.model]
    : listOllamaModels();
};

export const resolveModel = async (requested?: string): Promise<string> =>
  isHosted() ? config.llm.model : resolveOllamaModel(requested);
