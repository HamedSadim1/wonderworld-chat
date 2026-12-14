import { useCallback, useEffect, useRef, useState } from "react";
import { API } from "@/lib/constants";
import { nearestLoketten } from "@/lib/geo";
import { NL } from "@/lib/locales/nl";
import { notificationAudio, playAudioSafe, popAudio } from "@/lib/audio";
import { focusChatTitle, getFriendlyErrorMessage } from "@/lib/utils";
import { getAuthHeaders } from "@/lib/neon";
import type { ChatFormData, Message } from "@/types/chat";

const CONVERSATION_KEY = "stad-antwerpen-conversation";

/**
 * One conversation per browser, shared by every tab, so a second tab can
 * follow the stored transcript through Neon Realtime.
 */
const getConversationId = (): string => {
  try {
    const stored = window.localStorage.getItem(CONVERSATION_KEY);
    if (stored) return stored;
    const created = crypto.randomUUID();
    window.localStorage.setItem(CONVERSATION_KEY, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
};

type SubmitOptions = {
  appendUserMessage?: boolean;
  /** Set when the visitor said no to the location question. */
  skipLocationPrompt?: boolean;
};

/** A question only a position can answer well. */
const asksForNearestLoket = (prompt: string): boolean =>
  prompt.toLowerCase().includes("loket") &&
  /(dichtst|dichtbij|dichtste|buurt)/.test(prompt.toLowerCase());

/** A question about booking a moment at a counter. */
const asksForAppointment = (prompt: string): boolean =>
  /afspraak|afsprake|tijdslot|tijdsslot|vrije (tijd|plek|moment|slot)|wanneer kan ik terecht/i.test(
    prompt
  );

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

  const [conversationId, setConversationId] = useState(getConversationId);
  const abortControllerRef = useRef<AbortController | null>(null);

  // The question that waits for a yes on the location.
  const [locationRequest, setLocationRequest] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  // The panel with free moments, shown when a question is about an appointment.
  const [showSlots, setShowSlots] = useState(false);

  // A stored transcript comes back after a reload. The server keeps it in
  // Neon Postgres; without a database the list is empty.
  useEffect(() => {
    let cancelled = false;

    void fetch(`${API.baseUrl}${API.historyEndpoint}?id=${conversationId}`)
      .then((response) => (response.ok ? response.json() : null))
      .then(
        (data: { messages?: { role: string; content: string }[] } | null) => {
          if (cancelled || !data?.messages?.length) return;
          const stored = data.messages
            .filter(
              (message) =>
                message.role === "user" || message.role === "assistant"
            )
            .map((message) => ({
              role: message.role as Message["role"],
              content: message.content,
            }));

          setMessages((current) => (current.length > 0 ? current : stored));
        }
      )
      .catch((error: unknown) => {
        console.error("Could not read the stored conversation", error);
      });

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  /** Start over with a fresh id, so the old transcript stays behind. */
  const startNewConversation = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    const next = crypto.randomUUID();
    try {
      window.localStorage.setItem(CONVERSATION_KEY, next);
    } catch {
      // A browser that blocks storage still gets a new conversation.
    }

    setConversationId(next);
    setMessages([]);
    setError("");
    setIsAssistantTyping(false);
    setIsStreaming(false);
    setShowSlots(false);
    setLocationRequest(null);
    focusChatTitle();
  }, []);

  const submit = useCallback(
    async (
      { prompt, model }: ChatFormData,
      {
        appendUserMessage = true,
        skipLocationPrompt = false,
      }: SubmitOptions = {}
    ) => {
      // A nearest-loket question waits for the location question first.
      if (!skipLocationPrompt && asksForNearestLoket(prompt)) {
        setError("");
        setLocationRequest(prompt);
        return;
      }

      if (asksForAppointment(prompt)) setShowSlots(true);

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
          headers: {
            "Content-Type": "application/json",
            // A signed-in visitor sends a JWT, so the server stores their id.
            ...(await getAuthHeaders()),
          },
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

  /**
   * Ask the browser for a position and answer with the closest loket. The
   * position never leaves the browser; only the name of the loket appears in
   * the chat.
   */
  const allowLocation = useCallback(() => {
    const prompt = locationRequest;
    if (!prompt) return;

    setLocationRequest(null);
    playAudioSafe(popAudio);

    const answer = (content: string) => {
      setMessages((prev) => [
        ...prev,
        { role: "user", content: prompt, timestamp: new Date() },
        { role: "assistant", content, timestamp: new Date() },
      ]);
      playAudioSafe(notificationAudio);
    };

    if (!("geolocation" in navigator)) {
      answer(NL.chat.locationUnavailable);
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        answer(
          NL.chat.nearestLoketAnswer(
            nearestLoketten(position.coords.latitude, position.coords.longitude)
          )
        );
      },
      (positionError) => {
        setIsLocating(false);
        console.error(positionError);
        answer(NL.chat.locationDenied);
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 }
    );
  }, [locationRequest]);

  const dismissSlots = useCallback(() => setShowSlots(false), []);

  /** No location: let the assistant ask for a district. */
  const declineLocation = useCallback(
    (model: string) => {
      const prompt = locationRequest;
      if (!prompt) return;

      setLocationRequest(null);
      void submit({ prompt, model }, { skipLocationPrompt: true });
    },
    [locationRequest, submit]
  );

  /**
   * Add rows that another tab stored. Rows this tab already shows are skipped,
   * so the live stream never duplicates its own transcript.
   */
  const appendStoredMessages = useCallback(
    (rows: { role: string; content: string; created_at: string }[]) => {
      const known = new Set(
        messages.map((message) => `${message.role}:${message.content.trim()}`)
      );
      const extra = rows
        .filter((row) => row.role === "user" || row.role === "assistant")
        .filter((row) => !known.has(`${row.role}:${row.content.trim()}`))
        .map((row) => ({
          role: row.role as Message["role"],
          content: row.content,
          timestamp: new Date(row.created_at),
        }));

      if (extra.length > 0) setMessages((prev) => [...prev, ...extra]);
    },
    [messages]
  );

  return {
    messages,
    isAssistantTyping,
    isStreaming,
    error,
    submit,
    retry,
    conversationId,
    appendStoredMessages,
    startNewConversation,
    locationRequest,
    isLocating,
    allowLocation,
    declineLocation,
    showSlots,
    dismissSlots,
  };
};
