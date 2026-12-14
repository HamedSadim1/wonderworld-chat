import { useId, type ReactNode } from "react";
import { X, type LucideIcon } from "lucide-react";

type ComposerPanelProps = {
  icon: LucideIcon;
  title: string;
  body: string;
  onClose?: () => void;
  closeLabel?: string;
  children: ReactNode;
};

/**
 * The strip above the composer that asks something or offers a choice. Both
 * the location question and the time slots sit in the same shell, so they look
 * and behave the same.
 */
export const ComposerPanel = ({
  icon: Icon,
  title,
  body,
  onClose,
  closeLabel,
  children,
}: ComposerPanelProps) => {
  const titleId = useId();

  return (
    <div
      role="region"
      aria-labelledby={titleId}
      className="border-t border-hairline bg-sunk px-4 py-3 sm:px-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Icon
            className="mt-0.5 size-4 shrink-0 text-red"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p
              id={titleId}
              className="font-sans text-[0.8125rem] font-semibold text-ink"
            >
              {title}
            </p>
            <p className="mt-0.5 font-sans text-xs leading-relaxed text-ink-muted">
              {body}
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="rounded-[4px] p-1 text-ink-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {children}
    </div>
  );
};
