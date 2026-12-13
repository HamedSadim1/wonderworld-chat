import ChatInput from "./ChatInput";
import { NL } from "@/lib/locales/nl";
import type { ChatFormData } from "@/types/chat";

type ChatFooterProps = {
  onSubmit: (data: ChatFormData) => Promise<void>;
  isLoading: boolean;
  disabled?: boolean;
  models: readonly { value: string; label: string }[];
  selectedModel?: string;
  onModelChange?: (model: string) => void;
};

export const ChatFooter = ({
  onSubmit,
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
