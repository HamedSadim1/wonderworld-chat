import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { API } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { getAuthHeaders } from "@/lib/neon";

type ExportButtonProps = {
  conversationId: string;
  disabled?: boolean;
};

/**
 * Writes the transcript to the Neon `uploads` bucket and opens the signed
 * download link. The bucket is private, so the link expires after an hour.
 */
export const ExportButton = ({
  conversationId,
  disabled = false,
}: ExportButtonProps) => {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleExport = async () => {
    setBusy(true);
    setFailed(false);

    try {
      const response = await fetch(
        `${API.baseUrl}${API.exportEndpoint}?id=${conversationId}`,
        { headers: await getAuthHeaders() }
      );

      if (!response.ok) throw new Error(`Export failed: ${response.status}`);

      const { url } = (await response.json()) as { url: string };
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleExport()}
      disabled={disabled || busy}
      title={failed ? NL.chat.exportError : NL.chat.exportLabel}
      aria-label={failed ? NL.chat.exportError : NL.chat.exportLabel}
      className="inline-flex items-center gap-1.5 rounded-[3px] px-2 py-1 font-sans text-[0.6875rem] font-medium text-ink-muted transition-colors hover:bg-sunk hover:text-red disabled:cursor-not-allowed disabled:opacity-40"
    >
      {busy ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Download className="size-3.5" />
      )}
      <span className="hidden sm:inline">
        {failed ? NL.chat.exportError : NL.chat.exportLabel}
      </span>
    </button>
  );
};
