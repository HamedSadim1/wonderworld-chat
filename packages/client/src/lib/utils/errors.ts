import { NL } from "@/lib/locales/nl";

/** Turn a thrown error into a line a visitor can read. */
export const getFriendlyErrorMessage = (error: unknown): string => {
  if (!(error instanceof Error)) {
    return NL.chat.errorMessage;
  }

  const message = error.message.toLowerCase();

  if (message.includes("ollama") && message.includes("timed out")) {
    return NL.chat.ollamaTimeoutError;
  }

  if (message.includes("ollama") && message.includes("failed to connect")) {
    return NL.chat.ollamaConnectionError;
  }

  return error.message;
};
