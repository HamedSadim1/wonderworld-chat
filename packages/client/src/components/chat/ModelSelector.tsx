import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import { NL } from "@/lib/locales/nl";

interface ModelSelectorProps {
  models: readonly { value: string; label: string }[];
  selected: string;
  onSelect: (model: string) => void;
  disabled?: boolean;
}

export const ModelSelector = ({
  models,
  selected,
  onSelect,
  disabled = false,
}: ModelSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const optionId = (index: number) => `${baseId}-option-${index}`;

  const selectedIndex = Math.max(
    models.findIndex((model) => model.value === selected),
    0
  );
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);

  const selectedModel = models.find((model) => model.value === selected);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) optionRefs.current[activeIndex]?.focus();
  }, [isOpen, activeIndex]);

  const openDropdown = () => {
    setActiveIndex(selectedIndex);
    setIsOpen(true);
  };

  const closeDropdown = (returnFocus = false) => {
    setIsOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  const handleSelect = (value: string) => {
    onSelect(value);
    closeDropdown(true);
  };

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (disabled) return;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
      case "Enter":
      case " ":
        event.preventDefault();
        openDropdown();
        break;
      case "Escape":
        event.preventDefault();
        closeDropdown();
        break;
    }
  };

  const handleListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (models.length === 0) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((prev) => (prev < models.length - 1 ? prev + 1 : prev));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(models.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        handleSelect(models[activeIndex].value);
        break;
      case "Escape":
        event.preventDefault();
        closeDropdown(true);
        break;
      case "Tab":
        closeDropdown();
        break;
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!containerRef.current?.contains(event.relatedTarget as Node)) {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative" onBlur={handleBlur}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (isOpen ? closeDropdown() : openDropdown())}
        onKeyDown={handleTriggerKeyDown}
        disabled={disabled}
        className="flex items-center gap-1.5 rounded-[3px] border border-hairline px-2 py-1 font-sans text-xs text-ink-soft transition-colors hover:border-ink-muted hover:text-ink disabled:opacity-50"
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-expanded={isOpen}
        aria-label={`${NL.chat.modelSelectorLabel}: ${selectedModel?.label ?? selected}`}
        title={NL.chat.modelMenuHint}
      >
        <SlidersHorizontal aria-hidden="true" className="size-3.5" />
        <span>{NL.chat.modelSelectorLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={NL.chat.modelListLabel}
          className="absolute bottom-full left-0 z-50 mb-2 min-w-40 origin-bottom-left animate-popup-in rounded-control border border-hairline bg-sheet p-1 shadow-[0_12px_24px_rgba(22,22,22,0.12)]"
        >
          {models.map((model, index) => (
            <div
              key={model.value}
              id={optionId(index)}
              role="option"
              tabIndex={-1}
              aria-selected={model.value === selected}
              ref={(element) => {
                optionRefs.current[index] = element;
              }}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => handleSelect(model.value)}
              onKeyDown={handleListKeyDown}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-[3px] px-2 py-1.5 text-left font-sans text-[0.8125rem] ${
                index === activeIndex
                  ? "bg-sunk text-ink"
                  : "text-ink-soft hover:bg-sunk hover:text-ink"
              }`}
            >
              <span>{model.label}</span>
              {model.value === selected && (
                <Check aria-hidden="true" className="size-3.5 text-red" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
