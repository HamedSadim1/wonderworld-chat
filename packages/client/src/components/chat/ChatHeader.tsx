import { NL } from "@/lib/locales/nl";
import type { ConnectionStatus } from "@/types/chat";
import { ConnectionStatusBadge } from "./ConnectionStatusBadge";

type ChatHeaderProps = {
  status: ConnectionStatus;
};

export const ChatHeader = ({ status }: ChatHeaderProps) => {
  return (
    <header className="border-b border-hairline px-4 py-3.5 sm:px-5">
      <div className="flex items-center justify-between gap-3">
        <h1
          id="chat-title"
          tabIndex={-1}
          className="font-sans text-[0.9375rem] font-semibold leading-tight text-ink outline-none sm:text-base"
        >
          {NL.chat.title}
        </h1>
        <ConnectionStatusBadge status={status} />
      </div>
      <p className="mt-1.5 max-w-[62ch] font-sans text-[0.8125rem] leading-relaxed text-ink-muted">
        {NL.chat.subtitle}
      </p>
    </header>
  );
};
