import { useEffect, useRef, useState } from "react";
import ChatMessages from "./ChatMessages";
import TypingIndicator from "./TypingIndicator";
import { ChatHeader } from "./ChatHeader";
import { ErrorBanner } from "./ErrorBanner";
import { SuggestedPrompts } from "./SuggestedPrompts";
import { ChatFooter } from "./ChatFooter";
import { playAudioSafe, popAudio, notificationAudio } from "@/lib/audio";
import type { AxiosError } from "axios";
import { apiClient } from "@/lib/api";
import { API, CHAT, TIMING } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import type { ChatFormData, ConnectionStatus, Message } from "@/types/chat";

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

type ChatBotProps = {
  initialPrompt?: string | null;
  onPromptSent?: () => void;
};

type SubmitOptions = {
  appendUserMessage?: boolean;
};

const ChatBot = ({ initialPrompt = null, onPromptSent }: ChatBotProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAssistantTyping, setIsAssistantTyping] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string>("");
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("checking");
  const [selectedModel, setSelectedModel] = useState<string>(CHAT.defaultModel);
  const [models, setModels] = useState<
    readonly { value: string; label: string }[]
  >(CHAT.models);

  const conversationId = useRef(crypto.randomUUID()).current;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);
  const scrollFrameRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const checkConnection = async () => {
      try {
        const { data } = await apiClient.get<{
          status: string;
          ollama?: string;
        }>(API.healthEndpoint, {
          timeout: TIMING.healthCheckTimeout,
        });
        if (cancelled) return;

        if (data.status === "UP" && data.ollama === "reachable") {
          setConnectionStatus("online");
        } else {
          setConnectionStatus("offline");
        }
      } catch (error) {
        if (cancelled) return;

        const axiosError = error as AxiosError<{ ollama?: string }>;
        const ollamaStatus = axiosError.response?.data?.ollama;
        if (ollamaStatus === "unreachable") {
          setConnectionStatus("ollama-offline");
        } else {
          setConnectionStatus("offline");
        }
      } finally {
        if (!cancelled) {
          timer = setTimeout(checkConnection, TIMING.healthCheckInterval);
        }
      }
    };

    void checkConnection();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadModels = async () => {
      try {
        const { data } = await apiClient.get<{ models: string[] }>(
          API.modelsEndpoint,
          { timeout: TIMING.healthCheckTimeout }
        );
        if (
          cancelled ||
          !Array.isArray(data.models) ||
          data.models.length === 0
        ) {
          return;
        }

        const installed = data.models.map((name) => ({
          value: name,
          label: name,
        }));
        setModels(installed);
        setSelectedModel((current) =>
          installed.some((model) => model.value === current)
            ? current
            : installed[0].value
        );
      } catch {
        // Keep the fallback list when the model endpoint is unreachable.
      }
    };

    void loadModels();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const threshold = 100;
      isNearBottomRef.current =
        container.scrollHeight - container.scrollTop - container.clientHeight <=
        threshold;
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const scrollToBottom = () => {
      scrollFrameRef.current = null;
      if (!isNearBottomRef.current) return;

      const container = scrollContainerRef.current;
      if (!container) return;

      container.scrollTo({
        top: container.scrollHeight,
        // Follow the text directly while it streams; a smooth scroll on every
        // word would never catch up.
        behavior: isAssistantTyping || isStreaming ? "auto" : "smooth",
      });
    };

    if (scrollFrameRef.current !== null) {
      cancelAnimationFrame(scrollFrameRef.current);
    }

    scrollFrameRef.current = requestAnimationFrame(scrollToBottom);

    return () => {
      if (scrollFrameRef.current !== null) {
        cancelAnimationFrame(scrollFrameRef.current);
      }
    };
  }, [messages, isAssistantTyping, isStreaming, error]);

  const onSubmit = async (
    { prompt }: ChatFormData,
    { appendUserMessage = true }: SubmitOptions = {}
  ) => {
    isNearBottomRef.current = true;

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
        body: JSON.stringify({ prompt, conversationId, model: selectedModel }),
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
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = {
            ...lastMessage,
            content: currentMessage,
          };
          return newMessages;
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
    } catch (error) {
      console.error(error);
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
      const friendlyError = getFriendlyErrorMessage(error);
      setError(friendlyError);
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
  };

  const handleRetry = () => {
    setError("");
    const lastUserMessage = [...messages]
      .reverse()
      .find((msg) => msg.role === "user");
    if (lastUserMessage) {
      void onSubmit(
        { prompt: lastUserMessage.content, model: selectedModel },
        { appendUserMessage: false }
      );
    }
  };

  const handleSuggestedPrompt = (prompt: string) => {
    void onSubmit({ prompt, model: selectedModel });
  };

  const submitRef = useRef(onSubmit);
  const autoSentRef = useRef<string | null>(null);

  useEffect(() => {
    submitRef.current = onSubmit;
  });

  useEffect(() => {
    if (!initialPrompt) {
      autoSentRef.current = null;
      return;
    }

    if (autoSentRef.current === initialPrompt) return;
    autoSentRef.current = initialPrompt;

    onPromptSent?.();
    void submitRef.current({ prompt: initialPrompt, model: selectedModel });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const isEmpty = messages.length === 0 && !isAssistantTyping;

  return (
    <div className="flex h-[calc(100dvh-12rem)] min-h-[26rem] flex-col overflow-hidden rounded-panel border border-hairline bg-sheet lg:h-[calc(100dvh-14.5rem)]">
      <ChatHeader status={connectionStatus} />

      <div
        ref={scrollContainerRef}
        className="guide-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6"
      >
        {isEmpty ? (
          <div className="flex min-h-full flex-col justify-center">
            <div className="max-w-[52ch]">
              <p className="font-sans text-[1.375rem] font-semibold leading-snug tracking-tight text-ink sm:text-2xl">
                {NL.chat.introTitle}
              </p>
              <p className="mt-2 font-sans text-sm leading-relaxed text-ink-muted">
                {NL.chat.introBody}
              </p>
            </div>

            {!error && (
              <SuggestedPrompts
                prompts={CHAT.suggestedPrompts}
                onSelect={handleSuggestedPrompt}
              />
            )}
          </div>
        ) : (
          <ChatMessages messages={messages} />
        )}

        {isAssistantTyping && (
          <div className="mt-6">
            <TypingIndicator />
          </div>
        )}

        {error && (
          <div className="mt-6">
            <ErrorBanner error={error} onRetry={handleRetry} />
          </div>
        )}

        <div className="h-px w-full" />
      </div>

      <ChatFooter
        onSubmit={onSubmit}
        isLoading={isAssistantTyping}
        disabled={connectionStatus === "ollama-offline"}
        models={models}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
      />
    </div>
  );
};

export default ChatBot;
