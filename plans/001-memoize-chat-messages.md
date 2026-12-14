# 001 — Stop re-parsing every message on each streamed chunk

**Commit:** `6bb4208`
**Severity:** HIGH (performance, hot path)
**Category:** Performance
**Rule:** `react-doctor/no-locale-format-in-render` (related; see "Rule note")

## Why

`ChatBot` replaces the message array on every server-sent chunk. The assistant
answer arrives token by token, so one answer causes hundreds of updates. Each
update re-renders `ChatMessages`, which maps over every message and parses every
answer with `ReactMarkdown` again, including answers that did not change.

`formatTime` also builds a new `Intl.DateTimeFormat` per message per render:

```tsx
// packages/client/src/components/chat/ChatMessages.tsx, lines 12-19
const formatTime = (date?: Date) => {
  if (!date) return "";
  return new Intl.DateTimeFormat(APP.locale, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};
```

With 20 messages in a conversation, one streamed answer re-parses 20 markdown
documents per chunk. This is the most expensive work the client does.

## Target

Two changes in `packages/client/src/components/chat/ChatMessages.tsx`:

1. Build the formatter once, outside the component.
2. Render each message in a `memo` row, so only the row whose `content` changed
   re-renders. The parent must pass stable callbacks, or `memo` does nothing.

### Full target file

```tsx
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
```

Keep the existing `key` scheme. Do not switch to `crypto.randomUUID()` inside
render: that is `react-doctor/no-nondeterministic-id-value-in-render-body`.

## Steps

1. Open `packages/client/src/components/chat/ChatMessages.tsx`.
2. Replace the file with the target code above.
3. Run the checks in "Verification".

## Scope

- Only `packages/client/src/components/chat/ChatMessages.tsx` changes.
- Do not touch `ChatBot.tsx`, the message type, or the markdown styling.
- Do not add `useMemo` around the list, and do not introduce `React.memo` with a
  custom comparison function: the default shallow compare is enough, because
  `message` is a stable object, `index` is a number, `copied` is a boolean and
  `onCopy` is now stable.

## Verification

Mechanical:

```bash
cd packages/client && bun run check && bun run build
```

Behavioral:

1. Start the app (`bun run dev` at the repo root) and ask a question that gives a
   long answer, for example "Hoe vraag ik een identiteitskaart aan?".
2. Open React DevTools → Profiler → record while the answer streams.
3. Expect: only the last `MessageRow` shows as re-rendered during streaming. The
   earlier rows must not re-render.
4. Ask a second question. Both old rows stay still, the new one renders.
5. Press the copy button on an old answer and confirm the check mark appears, and
   that it disappears after about two seconds.

## Rule note

`no-locale-format-in-render` is gated to SSR (`Active when: react, ssr`). This
app is a client-only Vite build and passes `APP.locale` explicitly, so the SSR
mismatch the rule targets does not apply here. The hoisted formatter stays in the
plan as an allocation fix, not as a fix for that rule. Do not add the
`useEffect` + state round-trip the rule suggests; it would delay the timestamps.
