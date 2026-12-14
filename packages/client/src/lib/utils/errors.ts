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

/** Turn an Auth error message into a short Dutch sentence. */
export const translateAuthError = (message: string): string => {
  const text = message.toLowerCase();

  if (text.includes("already")) return NL.chat.authEmailTaken;
  if (text.includes("at least") || text.includes("too short")) {
    return NL.chat.authPasswordShort;
  }
  if (text.includes("invalid") || text.includes("incorrect")) {
    return text.includes("password")
      ? NL.chat.authWrongPassword
      : NL.chat.authInvalidEmail;
  }

  return NL.chat.authGenericError;
};
