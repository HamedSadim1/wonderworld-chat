import { useCallback, useEffect, useRef } from "react";
import type { Message } from "@/types/chat";

type ScrollFollowOptions = {
  messages: Message[];
  isAssistantTyping: boolean;
  isStreaming: boolean;
  error: string;
};

/**
 * Keeps the transcript at the bottom while it grows, but only when the reader
 * is already near the bottom. Scrolling up to read older text is never undone.
 */
export const useScrollFollow = ({
  messages,
  isAssistantTyping,
  isStreaming,
  error,
}: ScrollFollowOptions) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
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
      frameRef.current = null;
      if (!isNearBottomRef.current) return;

      const container = containerRef.current;
      if (!container) return;

      container.scrollTo({
        top: container.scrollHeight,
        // Follow the text directly while it streams; a smooth scroll on every
        // word would never catch up.
        behavior: isAssistantTyping || isStreaming ? "auto" : "smooth",
      });
    };

    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
    }

    frameRef.current = requestAnimationFrame(scrollToBottom);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [messages, isAssistantTyping, isStreaming, error]);

  const followNewContent = useCallback(() => {
    isNearBottomRef.current = true;
  }, []);

  return { containerRef, followNewContent };
};
