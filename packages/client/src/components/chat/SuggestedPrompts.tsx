type SuggestedPromptsProps = {
  prompts: readonly string[];
  onSelect: (prompt: string) => void;
};

export const SuggestedPrompts = ({
  prompts,
  onSelect,
}: SuggestedPromptsProps) => {
  return (
    <ul className="mt-6 max-w-[52ch] border-t border-hairline">
      {prompts.map((prompt) => (
        <li key={prompt} className="border-b border-hairline">
          <button
            type="button"
            onClick={() => onSelect(prompt)}
            className="w-full rounded-[2px] px-2 py-3 text-left font-sans text-sm leading-snug text-ink-soft transition-colors hover:bg-sunk hover:text-red"
          >
            {prompt}
          </button>
        </li>
      ))}
    </ul>
  );
};
