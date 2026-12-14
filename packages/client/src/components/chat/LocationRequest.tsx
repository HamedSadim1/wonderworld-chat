import { Loader2, MapPin } from "lucide-react";
import { Button } from "@/components/ui";
import { ComposerPanel } from "./ComposerPanel";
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
    <ComposerPanel
      icon={MapPin}
      title={NL.chat.locationTitle}
      body={NL.chat.locationBody}
    >
      <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-6">
        <Button
          type="button"
          size="sm"
          onClick={onAllow}
          disabled={isLocating}
          className="gap-1.5 text-xs"
        >
          {isLocating ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <MapPin className="size-3.5" aria-hidden="true" />
          )}
          {isLocating ? NL.chat.locationSearching : NL.chat.locationAllow}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onDecline}
          className="text-xs"
        >
          {NL.chat.locationDecline}
        </Button>
      </div>
    </ComposerPanel>
  );
};
