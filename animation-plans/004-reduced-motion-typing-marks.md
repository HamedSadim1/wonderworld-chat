# 004 — Keep the waiting marks visible with reduced motion

**Commit:** `6aa1fa8`
**Severity:** LOW (accessibility; only for visitors who ask for less motion)
**Category:** Accessibility

## Why

The three red marks in `TypingIndicator` pulse by opacity. The global
reduced-motion reset in `index.css` sets `animation-duration: 0.01ms` and
`animation-iteration-count: 1`, so the pulse jumps straight to its last
keyframe — `opacity: 0.2`. Visitors with reduced motion enabled see three nearly
invisible dots. The text next to them still says the assistant is searching, so
nothing is lost in meaning, but the graphic is broken.

Current code, `packages/client/src/index.css`, lines 135-155:

```css
@keyframes mark-pulse {
  0%,
  100% {
    opacity: 0.2;
  }
  50% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  ::before,
  ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Current code, `packages/client/src/components/chat/TypingIndicator.tsx`,
lines 25-32:

```tsx
const Mark = ({ delay }: MarkProps) => (
  <span
    className="size-1.5 rounded-[1px] bg-red"
    style={{
      animation: "mark-pulse 1.2s ease-in-out infinite",
      animationDelay: delay,
    }}
  />
);
```

## Target

1. Move the animation into a class in `index.css`, inside the existing
   `@layer components` block (next to `.prose-guide`):

```css
.typing-mark {
  animation: mark-pulse 1.2s ease-in-out infinite;
}
```

2. Directly after the global reduced-motion block, add:

```css
@media (prefers-reduced-motion: reduce) {
  .typing-mark {
    animation: none;
    opacity: 0.55;
  }
}
```

3. Use the class in the component and keep only the delay inline:

```tsx
const Mark = ({ delay }: MarkProps) => (
  <span
    className="typing-mark size-1.5 rounded-[1px] bg-red"
    style={{ animationDelay: delay }}
  />
);
```

0.55 opacity keeps the marks visible as a static group. Do not use a static
full-opacity row: the marks would look like three finished bullets.

## Steps

1. Open `packages/client/src/index.css`.
2. Add `.typing-mark` inside `@layer components`, after `.prose-guide` rules.
3. Add the `@media (prefers-reduced-motion: reduce)` block with `.typing-mark`
   after the existing global block.
4. Open `packages/client/src/components/chat/TypingIndicator.tsx`.
5. Replace the inline `animation` with the `typing-mark` class; keep
   `animationDelay` in the style.
6. Run the checks and the feel-check.

## Scope

- Only `packages/client/src/index.css` and
  `packages/client/src/components/chat/TypingIndicator.tsx`.
- Do not change the keyframes, the 1.2s duration, the 160ms stagger, or the
  global reset.

## Verification

Mechanical:

```bash
cd packages/client && bun run check && bun run build
```

Feel-check:

1. Ask a question in `http://localhost:5173/#/gesprek`. While the model loads,
   the three marks pulse out of step; only the first one pulses until the text
   arrives.
2. In Chrome DevTools → Rendering, set "Emulate CSS prefers-reduced-motion:
   reduce". Ask again. The marks must be static and clearly visible, and the
   text "De stadsassistent zoekt het op" must still show.
