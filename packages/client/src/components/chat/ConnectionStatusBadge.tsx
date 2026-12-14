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
  "model-offline": {
    dot: "bg-orange",
    label: NL.connection.modelOffline,
    description: NL.connection.modelOfflineDescription,
  },
};

type ConnectionStatusBadgeProps = {
  status: ConnectionStatus;
};

/**
 * One quiet status mark. The dot carries the colour; the words show from the
 * small breakpoint up, so the header stays small on a phone.
 */
export const ConnectionStatusBadge = ({
  status,
}: ConnectionStatusBadgeProps) => {
  const currentStatus = statusConfig[status];

  return (
    <div
      className="flex shrink-0 items-center gap-1.5 px-1 font-sans text-xs text-ink-soft"
      title={currentStatus.description}
    >
      <span
        className={`size-2 rounded-full ${currentStatus.dot}`}
        aria-hidden="true"
      />
      <span>{currentStatus.label}</span>
      <span className="sr-only">
        {NL.connection.label}: {currentStatus.label}
      </span>
    </div>
  );
};
