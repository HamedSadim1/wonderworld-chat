import { NL } from "@/lib/locales/nl";
import type { ConnectionStatus } from "@/types/chat";

type StatusConfig = {
  dot: string;
  label: string;
  description: string;
};

const statusConfig: Record<ConnectionStatus, StatusConfig> = {
  checking: {
    dot: "bg-orange",
    label: NL.connection.checking,
    description: NL.connection.checkingDescription,
  },
  online: {
    dot: "bg-ok",
    label: NL.connection.online,
    description: NL.connection.onlineDescription,
  },
  offline: {
    dot: "bg-red",
    label: NL.connection.offline,
    description: NL.connection.offlineDescription,
  },
  "ollama-offline": {
    dot: "bg-orange",
    label: NL.connection.ollamaOffline,
    description: NL.connection.ollamaOfflineDescription,
  },
};

type ConnectionStatusBadgeProps = {
  status: ConnectionStatus;
};

export const ConnectionStatusBadge = ({
  status,
}: ConnectionStatusBadgeProps) => {
  const currentStatus = statusConfig[status];

  return (
    <div
      className="flex shrink-0 items-center gap-2 font-sans text-[0.8125rem] text-ink-soft"
      title={currentStatus.description}
    >
      <span
        className={`size-2 rounded-full ${currentStatus.dot}`}
        aria-hidden="true"
      />
      <span>{currentStatus.label}</span>
      <span className="sr-only">: {currentStatus.description}</span>
    </div>
  );
};
