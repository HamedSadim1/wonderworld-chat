import { memo, useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy } from "lucide-react";
import { APP, SITE, TIMING } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import type { Message } from "@/types/chat";

interface ChatMessagesProps {
  messages: Message[];
}

const timeFormatter = new Intl.DateTimeFormat(APP.locale, {
  hour: "2-digit",
  minute: "2-digit",
});

const formatTime = (date?: Date) => (date ? timeFormatter.format(date) : "");

type RowProps = {
  message: Message;
  index: number;
  copied: boolean;
  onCopy: (text: string, index: number) => void;
};

const MessageRow = memo(({ message, index, copied, onCopy }: RowProps) => {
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

  return (
    <article className="max-w-[68ch]">
      <div className="flex items-center gap-2">
        <span className="font-sans text-xs font-semibold text-red">
          {SITE.botName}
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
    </article>
  );
});

MessageRow.displayName = "MessageRow";

const ChatMessages = ({ messages }: ChatMessagesProps) => {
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
          onCopy={handleCopy}
        />
      ))}
    </div>
  );
};

export default ChatMessages;
