# 003 — Give the model picker a valid listbox pattern

**Status: done.** The shipped code differs from the target below in one way: focus
moves to the option itself instead of using `aria-activedescendant`. The project's
ESLint config (`jsx-a11y/interactive-supports-focus`,
`jsx-a11y/click-events-have-key-events`) rejects an option with `onClick` that is
not focusable and has no key handler. Each option now has `tabIndex={-1}`, its own
`onKeyDown`, and receives focus when it becomes active. The accessible result is
the same: focus sits on the option, so a screen reader announces its name and
`aria-selected` state. `aria-activedescendant` is not needed in that pattern and
was removed.

**Commit:** `6bb4208`
**Severity:** HIGH (accessibility, primary control in the composer)
**Category:** Accessibility
**Rule:** none exact; closest is `react-doctor/aria-role` / `react-doctor/no-uninformative-aria-label`

## Why

`ModelSelector` sets `role="listbox"` on a `div` that contains a `ul` with `li`
elements, and each option is a `button` with `role="option"`. That breaks the
ARIA listbox structure: a listbox may only contain options (or groups). A screen
reader announces the popup as a listbox with no options.

Focus also stays on the trigger while the arrow keys move `activeIndex`. No
element has focus inside the listbox and `aria-activedescendant` is missing, so
nothing is announced when the visitor moves through the models.

Current structure, `packages/client/src/components/chat/ModelSelector.tsx`:

```tsx
const listboxId = "model-listbox";
...
<div
  id={listboxId}
  className="absolute bottom-full left-0 z-50 mb-2 min-w-40 ..."
  role="listbox"
  aria-label={NL.chat.modelListLabel}
>
  <ul className="flex flex-col">
    {models.map((model, index) => (
      <li key={model.value}>
        <button
          type="button"
          id={getOptionId(index)}
          role="option"
          aria-selected={model.value === selected}
          onClick={() => handleSelect(model.value)}
          onMouseEnter={() => setActiveIndex(index)}
          ...
```

The hard-coded `listboxId` also collides if the component is rendered twice.

## Target

Replace the whole file with the code below. It keeps the same look and the same
props.

```tsx
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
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
  const listRef = useRef<HTMLDivElement>(null);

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
    if (isOpen) listRef.current?.focus();
  }, [isOpen]);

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
        aria-label={NL.chat.modelSelectorLabel}
      >
        <span className="max-w-32 truncate">
          {selectedModel?.label ?? selected}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          aria-label={NL.chat.modelListLabel}
          aria-activedescendant={optionId(activeIndex)}
          onKeyDown={handleListKeyDown}
          className="absolute bottom-full left-0 z-50 mb-2 min-w-40 rounded-control border border-hairline bg-sheet p-1 shadow-[0_12px_24px_rgba(22,22,22,0.12)] focus-visible:outline-red"
        >
          {models.map((model, index) => (
            <div
              key={model.value}
              id={optionId(index)}
              role="option"
              aria-selected={model.value === selected}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => handleSelect(model.value)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-[3px] px-2 py-1.5 text-left font-sans text-[0.8125rem] transition-colors ${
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
```

## Steps

1. Open `packages/client/src/components/chat/ModelSelector.tsx`.
2. Replace the file with the target code.
3. Confirm nothing else imports `getOptionId` or `listboxId`:
   `rg "model-listbox|getOptionId" packages/client/src` must return only this
   file.
4. Run the checks and the keyboard walk below.

## Scope

- Only `packages/client/src/components/chat/ModelSelector.tsx`.
- Do not replace the component with a native `<select>`: the custom popup is a
  design decision of this project.
- Do not change the props, the labels in `nl.ts`, or the trigger styling.

## Verification

Mechanical:

```bash
cd packages/client && bun run check && bun run build
```

Keyboard walk (do this with a real browser):

1. Tab to the model trigger. Press Enter. The popup opens and focus moves into
   it (the listbox gets focus; the outline is visible).
2. Press ArrowDown twice: the highlight moves and the screen reader (or the
   accessibility tree in DevTools) reports the active option.
3. Press Enter: the model is chosen, the popup closes, focus returns to the
   trigger.
4. Press Escape in the popup: it closes and focus returns to the trigger.
5. Click outside: the popup closes.
6. With the mouse, hover and click an option: the model changes.
