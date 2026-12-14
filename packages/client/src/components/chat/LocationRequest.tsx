import { Loader2, MapPin } from "lucide-react";
import { NL } from "@/lib/locales/nl";

type LocationRequestProps = {
  isLocating: boolean;
  onAllow: () => void;
  onDecline: () => void;
};

/**
 * The question before the browser asks for a position. The visitor chooses
 * here, not in a browser popup that appears without context.
 */
export const LocationRequest = ({
  isLocating,
  onAllow,
  onDecline,
}: LocationRequestProps) => {
  return (
    <div
      role="group"
      aria-labelledby="location-title"
      className="border-t border-hairline bg-sunk px-4 py-3 sm:px-5"
    >
      <div className="flex items-start gap-2">
        <MapPin
          className="mt-0.5 size-4 shrink-0 text-red"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p
            id="location-title"
            className="font-sans text-[0.8125rem] font-semibold text-ink"
          >
            {NL.chat.locationTitle}
          </p>
          <p className="mt-0.5 font-sans text-xs leading-relaxed text-ink-muted">
            {NL.chat.locationBody}
          </p>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-6">
        <button
          type="button"
          onClick={onAllow}
          disabled={isLocating}
          className="inline-flex items-center gap-1.5 rounded-control bg-red px-2.5 py-1.5 font-sans text-xs font-semibold text-sheet transition-colors hover:bg-red-deep disabled:opacity-60"
        >
          {isLocating ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <MapPin className="size-3.5" aria-hidden="true" />
          )}
          {isLocating ? NL.chat.locationSearching : NL.chat.locationAllow}
        </button>
        <button
          type="button"
          onClick={onDecline}
          className="rounded-control border border-hairline bg-sheet px-2.5 py-1.5 font-sans text-xs font-medium text-ink-soft transition-colors hover:border-ink-muted hover:text-ink"
        >
          {NL.chat.locationDecline}
        </button>
      </div>
    </div>
  );
};
