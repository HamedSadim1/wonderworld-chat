import ChatInput from "./ChatInput";
import { NL } from "@/lib/locales/nl";
import type { ChatFormData, ModelControls } from "@/types/chat";

type ChatFooterProps = {
  onSubmit: (data: ChatFormData) => Promise<void>;
  onStop: () => void;
  isLoading: boolean;
  disabled?: boolean;
} & ModelControls;

export const ChatFooter = ({
  onSubmit,
  onStop,
  isLoading,
  disabled,
  models,
  selectedModel,
  onModelChange,
}: ChatFooterProps) => {
  return (
    <div className="border-t border-hairline px-4 py-3 sm:px-5">
      <ChatInput
        onSubmit={onSubmit}
        onStop={onStop}
        isLoading={isLoading}
        disabled={disabled}
        models={models}
        selectedModel={selectedModel}
        onModelChange={onModelChange}
      />
      <p className="mt-2 font-sans text-[11px] leading-relaxed text-ink-muted">
        {NL.chat.footerNote}
      </p>
    </div>
  );
};
