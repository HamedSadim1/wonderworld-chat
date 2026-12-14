import { memo, useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy } from "lucide-react";
import { ExternalLink } from "@/components/ui";
import { SITE, TIMING } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { findAnswerSource, formatTime } from "@/lib/utils";
import type { Message } from "@/types/chat";

interface ChatMessagesProps {
  messages: Message[];
  /** The last answer grows now, so a screen reader may announce it. */
  isStreaming?: boolean;
}

type RowProps = {
  message: Message;
  index: number;
  copied: boolean;
  isLive: boolean;
  onCopy: (text: string, index: number) => void;
};

const MessageRow = memo(
  ({ message, index, copied, isLive, onCopy }: RowProps) => {
    const time = formatTime(message.timestamp);

    if (message.role === "user") {
      return (
        <div className="flex justify-end">
          <div className="max-w-[85%] rounded-control bg-ink px-4 py-3 text-sheet sm:max-w-[70%]">
            <p className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed">
              {message.content}
            </p>
            <p className="mt-1.5 text-right font-sans text-[11px] tabular-nums text-sheet/70">
              {time}
            </p>
          </div>
        </div>
      );
    }

    const source = findAnswerSource(message.content);

    return (
      <article
        className="max-w-[68ch]"
        aria-live={isLive ? "polite" : undefined}
        aria-atomic="false"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-sans text-xs font-semibold text-red">
            {SITE.botName}
          </span>
          <span
            className="rounded-[3px] bg-red-soft px-1.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.06em] text-red"
            title={NL.chat.aiNote}
          >
            {NL.chat.aiLabel}
          </span>
          <span className="font-sans text-[11px] tabular-nums text-ink-muted">
            {time}
          </span>
          <button
            type="button"
            onClick={() => onCopy(message.content, index)}
            className="inline-flex size-7 items-center justify-center rounded-[3px] text-ink-muted transition-colors hover:bg-sunk hover:text-red"
            aria-label={copied ? NL.chat.copyDoneLabel : NL.chat.copyLabel}
            title={copied ? NL.chat.copyDoneLabel : NL.chat.copyLabel}
          >
            {copied ? (
              <Check className="size-3.5 text-ok" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </button>
        </div>

        <div className="prose prose-guide mt-1.5 max-w-none text-[0.9375rem]">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>

        {source ? (
          <p className="mt-2.5 flex flex-wrap items-baseline gap-1.5 border-t border-hairline pt-2 font-sans text-xs text-ink-muted">
            <span>{NL.chat.sourceLabel}:</span>
            <ExternalLink
              href={source.url}
              className="break-all text-red underline decoration-red/30 underline-offset-2 transition-colors hover:decoration-red"
            >
              {source.label}
            </ExternalLink>
          </p>
        ) : null}
      </article>
    );
  }
);

MessageRow.displayName = "MessageRow";

const ChatMessages = ({ messages, isStreaming = false }: ChatMessagesProps) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    []
  );

  const handleCopy = useCallback(async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(
        () => setCopiedIndex(null),
        TIMING.copiedFeedbackDuration
      );
    } catch (error) {
      console.error("Failed to copy text:", error);
    }
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {messages.map((message, index) => (
        <MessageRow
          key={`${message.timestamp?.getTime() ?? index}-${index}`}
          message={message}
          index={index}
          copied={copiedIndex === index}
          isLive={
            isStreaming &&
            index === messages.length - 1 &&
            message.role === "assistant"
          }
          onCopy={handleCopy}
        />
      ))}
    </div>
  );
};

export default ChatMessages;
