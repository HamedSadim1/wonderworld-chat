import { useEffect, useRef, useState } from "react";
import { Check, Download, Loader2, TriangleAlert } from "lucide-react";
import { API } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { getAuthHeaders } from "@/lib/neon";
import { toolbarButtonClass } from "./toolbar";

type ExportButtonProps = {
  conversationId: string;
  disabled?: boolean;
};

type ExportState = "idle" | "busy" | "done" | "error";

/**
 * Writes the transcript to the Neon `uploads` bucket and opens the signed
 * download link. The tab is opened in the click itself, because a browser
 * blocks a new tab that only opens after an await.
 */
export const ExportButton = ({
  conversationId,
  disabled = false,
}: ExportButtonProps) => {
  const [state, setState] = useState<ExportState>("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    []
  );

  const showResult = (next: ExportState) => {
    setState(next);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setState("idle"), 4000);
  };

  const handleExport = async () => {
    if (state === "busy" || disabled) return;

    // Opened inside the click, so the browser keeps it. Navigating later is
    // allowed; opening later is not.
    const tab = window.open("", "_blank");
    setState("busy");

    try {
      const response = await fetch(
        `${API.baseUrl}${API.exportEndpoint}?id=${conversationId}`,
        { headers: await getAuthHeaders() }
      );

      if (!response.ok) throw new Error(`Export failed: ${response.status}`);

      const { url } = (await response.json()) as { url: string };
      if (tab) {
        tab.opener = null;
        tab.location.href = url;
      } else {
        // The browser blocked the tab anyway: use this one.
        window.location.assign(url);
      }
      showResult("done");
    } catch (error) {
      console.error(error);
      tab?.close();
      showResult("error");
    }
  };

  const label =
    state === "busy"
      ? NL.chat.exportBusy
      : state === "error"
        ? NL.chat.exportError
        : NL.chat.exportLabel;

  return (
    <button
      type="button"
      onClick={() => void handleExport()}
      disabled={disabled || state === "busy"}
      title={state === "error" ? NL.chat.exportError : NL.chat.exportHint}
      aria-label={NL.chat.exportHint}
      className={`${toolbarButtonClass} ${state === "error" ? "text-red-deep" : ""}`}
    >
      {state === "busy" ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : state === "error" ? (
        <TriangleAlert className="size-3.5" aria-hidden="true" />
      ) : state === "done" ? (
        <Check className="size-3.5 text-ok" aria-hidden="true" />
      ) : (
        <Download className="size-3.5" aria-hidden="true" />
      )}
      <span className="hidden md:inline">{label}</span>
    </button>
  );
};
