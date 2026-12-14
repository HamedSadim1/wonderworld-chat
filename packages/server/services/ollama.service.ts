import { config } from "../config.js";
import { logger } from "../lib/logger.js";

type OllamaTag = {
  name?: string;
  model?: string;
};

type ModelCache = {
  models: string[];
  at: number;
};

const CACHE_MS = 30_000;

let cache: ModelCache | null = null;

export const listModels = async (): Promise<string[]> => {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    return cache.models;
  }

  const response = await fetch(`${config.ollama.baseUrl}/api/tags`, {
    signal: AbortSignal.timeout(3000),
  });

  if (!response.ok) {
    throw new Error(
      `Ollama returned ${response.status} for the model list at ${config.ollama.baseUrl}`
    );
  }

  const data = (await response.json()) as { models?: OllamaTag[] };
  const models = (data.models ?? [])
    .map((entry) => entry.name ?? entry.model ?? "")
    .filter((name) => name.length > 0);

  cache = { models, at: Date.now() };
  return models;
};

/**
 * Pick a model that is actually installed. A request may name a model that is
 * not pulled, and the configured model can be missing too; in both cases we
 * fall back to the first installed model so the user still gets an answer.
 */
export const resolveModel = async (requested?: string): Promise<string> => {
  let available: string[] = [];

  try {
    available = await listModels();
  } catch (error) {
    logger.warn({ error }, "Could not list Ollama models");
  }

  const isInstalled = (name?: string) =>
    Boolean(name) && available.includes(name as string);

  const resolved =
    (isInstalled(requested) && requested) ||
    (isInstalled(config.ollama.model) && config.ollama.model) ||
    available[0] ||
    requested ||
    config.ollama.model;

  if (!resolved) {
    throw new Error(
      "No Ollama model is available. Pull one first, for example: ollama pull gemma3:4b"
    );
  }

  if (available.length > 0 && requested && requested !== resolved) {
    logger.warn(
      { requested, resolved, available },
      "Requested model is not installed, using a fallback"
    );
  }

  return resolved;
};
