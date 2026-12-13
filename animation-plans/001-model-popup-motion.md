# 001 — Give the model popup an entrance

**Commit:** `6aa1fa8`
**Severity:** MEDIUM (feels off, seen every session)
**Category:** Physicality & origin

## Why

The model picker opens and closes with no transition at all: the popup is
inserted and removed from the DOM. Nothing connects it to the button that opened
it, so it reads as a flash rather than a surface that came from the trigger.

Current code, `packages/client/src/components/chat/ModelSelector.tsx`, around
line 160:

```tsx
{isOpen && (
  <div
    id={listboxId}
    role="listbox"
    aria-label={NL.chat.modelListLabel}
    className="absolute bottom-full left-0 z-50 mb-2 min-w-40 rounded-control border border-hairline bg-sheet p-1 shadow-[0_12px_24px_rgba(22,22,22,0.12)]"
  >
```

The popup sits above the trigger (`bottom-full`), so its origin must be the
bottom-left corner. The project has no motion tokens yet.

## Target

1. Add the keyframes and an animation token to the theme block in
   `packages/client/src/index.css`, after the existing `--radius-*` lines:

```css
  --animate-popup-in: popup-in 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

@keyframes popup-in {
  from {
    opacity: 0;
    transform: translateY(4px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
```

The `}` above closes the existing `@theme` block; place `@keyframes popup-in`
directly after it, at top level. Do not add a second `@theme` block.

2. Add two classes to the popup:

```tsx
className =
  "absolute bottom-full left-0 z-50 mb-2 min-w-40 origin-bottom-left animate-popup-in rounded-control border border-hairline bg-sheet p-1 shadow-[0_12px_24px_rgba(22,22,22,0.12)]";
```

That is the only component change.

Why these values:

- **150ms** is a small surface. A popup that takes longer than 200ms feels slow.
- **`cubic-bezier(0.23, 1, 0.32, 1)`** starts fast and settles gently. This is the
  ease-out curve the audit uses for every entrance in the app; do not replace it
  with Tailwind's default `ease` (`cubic-bezier(0.4, 0, 0.2, 1)`), which starts
  too slowly for a surface this small.
- **`scale(0.96)`**, never `scale(0)`: a popup that grows from zero looks like it
  was inflated. 0.96 keeps the surface solid while it settles.
- **4px** of travel is enough to show direction without a slide.

## Steps

1. Open `packages/client/src/index.css`.
2. Find the `@theme` block that ends after `--radius-control`.
3. Add `--animate-popup-in: ...;` as the last line inside it, then add the
   `@keyframes popup-in` block right after the closing brace.
4. Open `packages/client/src/components/chat/ModelSelector.tsx`.
5. Add `origin-bottom-left animate-popup-in` to the popup `div` className.
6. Run the checks and the feel-check.

## Scope

- Only `packages/client/src/index.css` and
  `packages/client/src/components/chat/ModelSelector.tsx`.
- Do not animate the close. The popup must disappear immediately: a closing
  animation delays the next click and adds nothing here.
- Do not animate the option rows.
- Do not touch the trigger, the ARIA attributes, or the focus logic.

## Verification

Mechanical:

```bash
cd packages/client && bun run check && bun run build
```

Feel-check:

1. Open `http://localhost:5173/#/gesprek` and click the model button with the
   mouse. The popup must fade and rise in from its bottom-left corner, and the
   first frame must already be at least 96% size.
2. Open it with the keyboard (Tab to the button, press Enter). The same
   animation plays, and focus still lands on the selected option.
3. Open and close it ten times fast. No flicker, no stuck opacity, and every
   close is instant.
4. Turn on "Emulate CSS prefers-reduced-motion: reduce" in Chrome DevTools →
   Rendering. The popup must appear in its final state with no motion.
