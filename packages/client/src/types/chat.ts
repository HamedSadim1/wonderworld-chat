export type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
};

export type ChatFormData = {
  prompt: string;
  model: string;
};

export type ModelOption = { value: string; label: string };

/** The model choice that ChatFooter passes on to ChatInput. */
export type ModelControls = {
  models: readonly ModelOption[];
  selectedModel?: string;
  onModelChange?: (model: string) => void;
};

export type ChatResponse = {
  message: string;
};

export type ConnectionStatus =
  "checking" | "online" | "offline" | "model-offline";
