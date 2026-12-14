import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import ChatMessages from "./ChatMessages";
import TypingIndicator from "./TypingIndicator";
import { ChatHeader } from "./ChatHeader";
import { ErrorBanner } from "./ErrorBanner";
import { SuggestedPrompts } from "./SuggestedPrompts";
import { ChatFooter } from "./ChatFooter";
import { LocationRequest } from "./LocationRequest";
import { SlotPicker } from "./SlotPicker";
import { useChatStream } from "./hooks/use-chat-stream";
import { useConnectionStatus } from "./hooks/use-connection-status";
import { useLiveTranscript } from "./hooks/use-live-transcript";
import { useModels } from "./hooks/use-models";
import { useScrollFollow } from "./hooks/use-scroll-follow";
import { CHAT } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import type { ChatFormData } from "@/types/chat";

type ChatBotProps = {
  initialPrompt?: string | null;
  onPromptSent?: () => void;
};

const ChatBot = ({ initialPrompt = null, onPromptSent }: ChatBotProps) => {
  const connectionStatus = useConnectionStatus();
  const { models, selectedModel, setSelectedModel } = useModels();
  const {
    messages,
    isAssistantTyping,
    isStreaming,
    error,
    submit,
    retry,
    conversationId,
    appendStoredMessages,
    startNewConversation,
    locationRequest,
    isLocating,
    allowLocation,
    declineLocation,
    showSlots,
    dismissSlots,
    stop,
  } = useChatStream();

  // One subscription for the whole conversation; it must not restart while
  // an answer streams.
  const isLive = useLiveTranscript({
    conversationId,
    active: messages.length > 0,
    onRows: appendStoredMessages,
  });
  const { containerRef, isNearBottom, followNewContent, jumpToBottom } =
    useScrollFollow({
      messages,
      isAssistantTyping,
      isStreaming,
      error,
    });

  const autoSentRef = useRef<string | null>(null);

  useEffect(() => {
    if (!initialPrompt) {
      autoSentRef.current = null;
      return;
    }

    if (autoSentRef.current === initialPrompt) return;
    autoSentRef.current = initialPrompt;

    onPromptSent?.();
    followNewContent();
    void submit({ prompt: initialPrompt, model: selectedModel });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const handleSubmit = async (data: ChatFormData) => {
    followNewContent();
    await submit(data);
  };

  const handleSuggestedPrompt = (prompt: string) => {
    followNewContent();
    void submit({ prompt, model: selectedModel });
  };

  const isEmpty = messages.length === 0 && !isAssistantTyping;

  return (
    <div className="flex h-[calc(100dvh-12rem)] min-h-[26rem] flex-col overflow-hidden rounded-panel border border-hairline bg-sheet lg:h-[calc(100dvh-14.5rem)]">
      <ChatHeader
        status={connectionStatus}
        conversationId={conversationId}
        canExport={messages.length > 0}
        isLive={isLive}
        onNewConversation={startNewConversation}
      />

      <div
        ref={containerRef}
        className="guide-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6"
      >
        {isEmpty ? (
          <div className="flex min-h-full flex-col justify-center">
            <div className="max-w-[52ch]">
              <p className="font-sans text-[1.375rem] font-semibold leading-snug tracking-tight text-ink sm:text-2xl">
                {NL.chat.introTitle}
              </p>
              <p className="mt-2 font-sans text-sm leading-relaxed text-ink-muted">
                {NL.chat.introBody}
              </p>
            </div>

            {!error && (
              <SuggestedPrompts
                prompts={CHAT.suggestedPrompts}
                onSelect={handleSuggestedPrompt}
              />
            )}
          </div>
        ) : (
          <ChatMessages messages={messages} isStreaming={isStreaming} />
        )}

        {isAssistantTyping && (
          <div className="mt-6">
            <TypingIndicator />
          </div>
        )}

        {error && (
          <div className="mt-6">
            <ErrorBanner error={error} onRetry={() => retry(selectedModel)} />
          </div>
        )}

        <div className="h-px w-full" />
      </div>

      <div className="relative">
        {!isNearBottom && messages.length > 0 ? (
          <button
            type="button"
            onClick={jumpToBottom}
            className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-hairline bg-sheet px-3 py-1.5 font-sans text-xs text-ink shadow-[0_4px_12px_rgba(22,22,22,0.08)] transition-colors hover:border-ink-muted"
          >
            <ArrowDown className="size-3.5" aria-hidden="true" />
            {NL.chat.jumpToBottom}
          </button>
        ) : null}
      </div>

      {locationRequest && (
        <LocationRequest
          isLocating={isLocating}
          onAllow={allowLocation}
          onDecline={() => declineLocation(selectedModel)}
        />
      )}

      {showSlots && !locationRequest && <SlotPicker onClose={dismissSlots} />}

      <ChatFooter
        onSubmit={handleSubmit}
        onStop={stop}
        isLoading={isAssistantTyping}
        disabled={connectionStatus === "model-offline"}
        models={models}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
      />
    </div>
  );
};

export default ChatBot;
