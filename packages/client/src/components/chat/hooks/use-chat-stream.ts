import { useCallback, useRef, useState } from "react";
import { API } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { notificationAudio, playAudioSafe, popAudio } from "@/lib/audio";
import type { ChatFormData, Message } from "@/types/chat";

const getFriendlyErrorMessage = (error: unknown): string => {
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

type SubmitOptions = {
  appendUserMessage?: boolean;
};

/**
 * Holds the conversation and the server-sent event stream.
 * A new question stops the previous request. A question that errors keeps the
 * user message so it can be retried without a duplicate.
 */
export const useChatStream = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAssistantTyping, setIsAssistantTyping] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");

  const conversationId = useRef(crypto.randomUUID()).current;
  const abortControllerRef = useRef<AbortController | null>(null);

  const submit = useCallback(
    async (
      { prompt, model }: ChatFormData,
      { appendUserMessage = true }: SubmitOptions = {}
    ) => {
      try {
        setError("");
        playAudioSafe(popAudio);

        if (appendUserMessage) {
          setMessages((prev) => [
            ...prev,
            { role: "user", content: prompt, timestamp: new Date() },
          ]);
        }
        setIsAssistantTyping(true);

        abortControllerRef.current?.abort();
        abortControllerRef.current = new AbortController();

        const response = await fetch(`${API.baseUrl}${API.chatEndpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, conversationId, model }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          const errorData = (await response.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(errorData.error ?? "Failed to send message");
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let currentMessage = "";
        let lineBuffer = "";

        if (!reader) {
          throw new Error("No response body");
        }

        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "", timestamp: new Date() },
        ]);

        const appendChunk = (chunk: string) => {
          currentMessage += chunk;
          setMessages((prev) => {
            const lastMessage = prev[prev.length - 1];
            if (!lastMessage || lastMessage.role !== "assistant") {
              return prev;
            }
            const nextMessages = [...prev];
            nextMessages[nextMessages.length - 1] = {
              ...lastMessage,
              content: currentMessage,
            };
            return nextMessages;
          });
        };

        const parseSSELine = (line: string) => {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data: ")) return;

          let data: { chunk: string } | { done: true } | { error: string };

          try {
            data = JSON.parse(trimmed.slice(6)) as
              { chunk: string } | { done: true } | { error: string };
          } catch (parseError) {
            console.error("Failed to parse SSE line:", trimmed, parseError);
            return;
          }

          if ("error" in data) {
            throw new Error(data.error);
          }

          if ("chunk" in data) {
            // The first piece of text replaces the waiting signal.
            setIsAssistantTyping(false);
            setIsStreaming(true);
            appendChunk(data.chunk);
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          lineBuffer += decoder.decode(value, { stream: true });
          const lines = lineBuffer.split("\n");
          lineBuffer = lines.pop() ?? "";

          for (const line of lines) {
            parseSSELine(line);
          }
        }

        parseSSELine(lineBuffer);

        playAudioSafe(notificationAudio);
      } catch (streamError) {
        console.error(streamError);
        if (streamError instanceof Error && streamError.name === "AbortError") {
          return;
        }
        setError(getFriendlyErrorMessage(streamError));
        setMessages((prev) => {
          const lastMessage = prev[prev.length - 1];
          if (
            lastMessage &&
            lastMessage.role === "assistant" &&
            lastMessage.content === ""
          ) {
            return prev.slice(0, -1);
          }
          return prev;
        });
      } finally {
        setIsAssistantTyping(false);
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [conversationId]
  );

  const retry = useCallback(
    (model: string) => {
      setError("");
      const lastUserMessage = [...messages]
        .reverse()
        .find((message) => message.role === "user");

      if (lastUserMessage) {
        void submit(
          { prompt: lastUserMessage.content, model },
          { appendUserMessage: false }
        );
      }
    },
    [messages, submit]
  );

  return { messages, isAssistantTyping, isStreaming, error, submit, retry };
};
