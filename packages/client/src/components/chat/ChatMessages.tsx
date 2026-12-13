import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy } from "lucide-react";
import { APP, SITE, TIMING } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import type { Message } from "@/types/chat";

interface ChatMessagesProps {
  messages: Message[];
}

const formatTime = (date?: Date) => {
  if (!date) return "";
  return new Intl.DateTimeFormat(APP.locale, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const ChatMessages = ({ messages }: ChatMessagesProps) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), TIMING.copiedFeedbackDuration);
    } catch (error) {
      console.error("Failed to copy text:", error);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {messages.map((msg, index) => {
        const messageKey = `${msg.timestamp?.getTime() ?? index}-${index}`;

        if (msg.role === "user") {
          return (
            <div key={messageKey} className="flex justify-end">
              <div className="max-w-[85%] rounded-control bg-ink px-4 py-3 text-sheet sm:max-w-[70%]">
                <p className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed">
                  {msg.content}
                </p>
                <p className="mt-1.5 text-right font-sans text-[11px] tabular-nums text-sheet/70">
                  {formatTime(msg.timestamp)}
                </p>
              </div>
            </div>
          );
        }

        const copied = copiedIndex === index;

        return (
          <article key={messageKey} className="max-w-[68ch]">
            <div className="flex items-center gap-2">
              <span className="font-sans text-xs font-semibold text-red">
                {SITE.botName}
              </span>
              <span className="font-sans text-[11px] tabular-nums text-ink-muted">
                {formatTime(msg.timestamp)}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(msg.content, index)}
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
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default ChatMessages;
