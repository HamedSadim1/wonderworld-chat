import { NL } from "@/lib/locales/nl";
import type { ConnectionStatus } from "@/types/chat";
import { AccountMenu } from "./AccountMenu";
import { ConnectionStatusBadge } from "./ConnectionStatusBadge";
import { ExportButton } from "./ExportButton";

type ChatHeaderProps = {
  status: ConnectionStatus;
  conversationId: string;
  canExport: boolean;
  isLive?: boolean;
};

export const ChatHeader = ({
  status,
  conversationId,
  canExport,
  isLive = false,
}: ChatHeaderProps) => {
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
        <div className="flex items-center gap-1">
          {isLive && (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-sunk px-2 py-0.5 font-sans text-[0.625rem] font-medium text-ok"
              title={NL.chat.liveHint}
            >
              <span className="size-1.5 rounded-full bg-ok" />
              {NL.chat.liveLabel}
            </span>
          )}
          <ExportButton conversationId={conversationId} disabled={!canExport} />
          <AccountMenu />
          <ConnectionStatusBadge status={status} />
        </div>
      </div>
      <p className="mt-1.5 max-w-[62ch] font-sans text-[0.8125rem] leading-relaxed text-ink-muted">
        {NL.chat.subtitle}
      </p>
    </header>
  );
};
