# 002 — The model highlight must not lag behind the arrow key

**Commit:** `6aa1fa8`
**Severity:** MEDIUM (keyboard action that should not animate)
**Category:** Purpose & frequency

## Why

The options in the model popup carry `transition-colors` (150ms). With the mouse
that is pleasant. With ArrowDown it is wrong: the highlight trails one step
behind the key, so holding ArrowDown looks like the list is playing catch-up.
Keyboard state changes must be immediate — the user already knows what they
pressed.

Current code, `packages/client/src/components/chat/ModelSelector.tsx`, around
line 177:

```tsx
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-[3px] px-2 py-1.5 text-left font-sans text-[0.8125rem] transition-colors ${
                index === activeIndex
                  ? "bg-sunk text-ink"
                  : "text-ink-soft hover:bg-sunk hover:text-ink"
              }`}
```

## Target

Remove `transition-colors` from the option row:

```tsx
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-[3px] px-2 py-1.5 text-left font-sans text-[0.8125rem] ${
                index === activeIndex
                  ? "bg-sunk text-ink"
                  : "text-ink-soft hover:bg-sunk hover:text-ink"
              }`}
```

Nothing else changes. The `bg-sunk` and `text-*` classes stay; only the
transition goes.

## Steps

1. Open `packages/client/src/components/chat/ModelSelector.tsx`.
2. Delete the `transition-colors` token from the option `div` className.
3. Do **not** remove `transition-colors` from the trigger button or from any
   other component: mouse hover on those is fine.
4. Run the checks and the feel-check.

## Scope

- Only the option `div` in `ModelSelector.tsx`.
- If you want hover feedback to stay soft, do not add a separate hover-only
  transition: the popup is open for a moment, and an instant highlight on hover
  is correct here too.

## Verification

Mechanical:

```bash
cd packages/client && bun run check && bun run build
```

Feel-check:

1. Open the model popup with the keyboard.
2. Hold ArrowDown and ArrowUp. The highlight must move on the same frame as the
   key press, with no trailing fade.
3. Press Enter. The chosen model is applied and the popup closes.
4. With the mouse, move over the options: the highlight appears instantly and
   the row is still readable.
