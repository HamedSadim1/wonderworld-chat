import { RotateCcw } from "lucide-react";
import { NL } from "@/lib/locales/nl";
import type { ConnectionStatus } from "@/types/chat";
import { AccountMenu } from "./AccountMenu";
import { ConnectionStatusBadge } from "./ConnectionStatusBadge";
import { ExportButton } from "./ExportButton";
import { toolbarButtonClass } from "./toolbar";

type ChatHeaderProps = {
  status: ConnectionStatus;
  conversationId: string;
  canExport: boolean;
  isLive?: boolean;
  onNewConversation: () => void;
};

export const ChatHeader = ({
  status,
  conversationId,
  canExport,
  isLive = false,
  onNewConversation,
}: ChatHeaderProps) => {
  return (
    <header className="border-b border-hairline px-4 py-3 sm:px-5">
      <div className="flex items-center justify-between gap-2">
        <h1
          id="chat-title"
          tabIndex={-1}
          className="min-w-0 truncate font-sans text-[0.9375rem] font-semibold leading-tight text-ink outline-none sm:text-base"
        >
          {NL.chat.title}
        </h1>

        <div className="-mr-1 flex shrink-0 items-center">
          {isLive && (
            <span
              className="mr-1.5 hidden items-center gap-1 font-sans text-[0.6875rem] font-medium text-ok sm:inline-flex"
              title={NL.chat.liveHint}
            >
              <span
                className="size-1.5 rounded-full bg-ok"
                aria-hidden="true"
              />
              {NL.chat.liveLabel}
            </span>
          )}

          <button
            type="button"
            onClick={onNewConversation}
            title={NL.chat.newConversationHint}
            className={toolbarButtonClass}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span className="hidden md:inline">{NL.chat.newConversation}</span>
          </button>

          <ExportButton conversationId={conversationId} disabled={!canExport} />
          <AccountMenu />

          {/* Only a problem is worth the room; a healthy assistant is quiet. */}
          {(status === "offline" || status === "model-offline") && (
            <span className="ml-1.5">
              <ConnectionStatusBadge status={status} />
            </span>
          )}
        </div>
      </div>

      <p className="mt-1 font-sans text-xs leading-relaxed text-ink-muted sm:text-[0.8125rem]">
        {NL.chat.subtitle}
      </p>
    </header>
  );
};
