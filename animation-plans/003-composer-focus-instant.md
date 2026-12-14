# 003 — The focus ring on the question box must appear at once

**Commit:** `6aa1fa8`
**Severity:** LOW (feel and accessibility polish, seen on every message)
**Category:** Accessibility / Purpose

## Why

The composer form uses the whole `transition` shorthand. In Tailwind 4 that
covers `box-shadow` as well, so the red focus ring (`focus-within:ring-1`) fades
in over 150ms. A focus indicator must be visible the moment focus lands; a
half-drawn ring reads as a glitch, especially when tabbing fast.

Current code, `packages/client/src/components/chat/ChatInput.tsx`, line 96:

```tsx
    <form
      onSubmit={handleFormSubmit}
      className="rounded-control border border-hairline bg-paper px-3 pb-2 pt-2.5 transition focus-within:border-red focus-within:ring-1 focus-within:ring-red/20"
      aria-label={NL.chat.inputAriaLabel}
    >
```

## Target

Replace the broad `transition` with `transition-colors`:

```tsx
className =
  "rounded-control border border-hairline bg-paper px-3 pb-2 pt-2.5 transition-colors focus-within:border-red focus-within:ring-1 focus-within:ring-red/20";
```

Result: the border color still eases over 150ms, and the ring and border width
appear on the same frame as the focus. `transition-colors` does not include
`box-shadow`, `transform` or `filter`.

## Steps

1. Open `packages/client/src/components/chat/ChatInput.tsx`.
2. Change `transition` to `transition-colors` in the `<form>` className.
3. Change nothing else in the file.
4. Run the checks and the feel-check.

## Scope

- Only the `<form>` className in `ChatInput.tsx`.
- Do not touch `focus-within:ring-*` or the border colors.
- Do not add `duration-*`: 150ms is Tailwind's default and is correct for a
  border color.

## Verification

Mechanical:

```bash
cd packages/client && bun run check && bun run build
```

Feel-check:

1. Open `http://localhost:5173/#/gesprek`.
2. Click into the question box. The ring must be fully visible immediately; the
   border may ease to red.
3. Press Tab until focus leaves the box, then Shift+Tab back. The ring must
   appear without a fade.
4. Type a long question that wraps: no layout jump while the box grows.
