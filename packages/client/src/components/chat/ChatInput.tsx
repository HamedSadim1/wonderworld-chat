import { useEffect, useRef } from "react";
import { ArrowUp, Square } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "../ui";
import { ModelSelector } from "./ModelSelector";
import { CHAT, TIMING } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import type { ChatFormData, ModelControls } from "@/types/chat";

type Props = {
  onSubmit: (data: ChatFormData) => Promise<void>;
  /** Stops the answer that is streaming in. */
  onStop?: () => void;
  isLoading?: boolean;
  disabled?: boolean;
} & ModelControls;

const ChatInput = ({
  onSubmit,
  onStop,
  isLoading = false,
  disabled = false,
  models,
  selectedModel = CHAT.defaultModel,
  onModelChange,
}: Props) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const {
    register,
    handleSubmit,
    formState,
    reset,
    setValue,
    clearErrors,
    control,
  } = useForm<ChatFormData>({
    mode: "onChange",
    defaultValues: { prompt: "", model: selectedModel },
  });

  const promptValue = useWatch({ control, name: "prompt", defaultValue: "" });
  const characterCount = promptValue.length;
  const nearLimit =
    characterCount >= CHAT.maxLength * TIMING.characterWarningThreshold;

  const { ref, ...rest } = register("prompt", {
    required: NL.validation.required,
    minLength: {
      value: CHAT.minLength,
      message: NL.validation.minLength(CHAT.minLength),
    },
    maxLength: {
      value: CHAT.maxLength,
      message: NL.validation.maxLength(CHAT.maxLength),
    },
    validate: (value) =>
      value.trim().length > 0 || NL.validation.notOnlyWhitespace,
  });

  const handleFormSubmit = handleSubmit(async (data: ChatFormData) => {
    if (isLoading) return;
    reset({ prompt: "", model: selectedModel });
    await onSubmit(data);
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleFormSubmit();
    }
  };

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    const next = Math.min(textarea.scrollHeight, TIMING.textareaMaxHeight);

    // The chat starts hidden while the landing page is open, and a hidden
    // field reports 0. Keep the browser's own height then, so the visitor
    // still sees a field to type in after picking a question.
    textarea.style.height = next > 0 ? `${next}px` : "";
  }, [promptValue]);

  useEffect(() => {
    // Only pull focus on devices with a pointer, so phones do not open the
    // keyboard on load.
    if (window.matchMedia("(pointer: fine)").matches) {
      textareaRef.current?.focus();
    }
  }, []);

  const isValid =
    !formState.errors.prompt &&
    promptValue.trim().length >= CHAT.minLength &&
    !isLoading;

  return (
    <form
      onSubmit={handleFormSubmit}
      className="rounded-control border border-hairline bg-paper px-3 pb-2 pt-2.5 transition-colors focus-within:border-ink-muted focus-within:ring-1 focus-within:ring-ink/10"
      aria-label={NL.chat.inputAriaLabel}
    >
      <label htmlFor="chat-prompt" className="sr-only">
        {NL.chat.inputAriaLabel}
      </label>

      <textarea
        {...rest}
        id="chat-prompt"
        name="prompt"
        ref={(element) => {
          ref(element);
          textareaRef.current = element;
        }}
        className="block max-h-40 w-full resize-none border-0 bg-transparent font-sans text-base leading-relaxed text-ink placeholder:text-ink-muted focus-visible:outline-none disabled:opacity-60 sm:text-[0.9375rem]"
        placeholder={NL.chat.placeholder}
        maxLength={CHAT.maxLength}
        minLength={CHAT.minLength}
        rows={1}
        disabled={disabled}
        aria-invalid={formState.errors.prompt ? "true" : "false"}
        onChange={(e) => {
          setValue("prompt", e.target.value, { shouldValidate: true });
          clearErrors("prompt");
        }}
        onKeyDown={handleKeyDown}
      />

      <div className="mt-1.5 flex items-end justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          {models.length > 0 ? (
            <ModelSelector
              models={models}
              selected={selectedModel}
              onSelect={(model) => {
                onModelChange?.(model);
                setValue("model", model);
              }}
              disabled={disabled || isLoading}
            />
          ) : null}
          {formState.errors.prompt ? (
            <span className="font-sans text-[11px] leading-tight text-red-deep">
              {formState.errors.prompt.message}
            </span>
          ) : nearLimit ? (
            <span className="font-sans text-[11px] tabular-nums text-red-deep">
              {characterCount}/{CHAT.maxLength}
            </span>
          ) : null}
        </div>

        {isLoading ? (
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={onStop}
            aria-label={NL.chat.stopLabel}
            title={NL.chat.stopLabel}
            className="rounded-control"
          >
            <Square className="size-3.5 fill-current" />
          </Button>
        ) : (
          <Button
            type="submit"
            size="icon"
            disabled={!isValid || disabled}
            aria-label={NL.chat.sendAriaLabel}
            className="rounded-control"
          >
            <ArrowUp className="size-4" />
          </Button>
        )}
      </div>
    </form>
  );
};

export default ChatInput;
