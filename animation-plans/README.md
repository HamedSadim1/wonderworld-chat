# Animation audit — Stad Antwerpen chat client

Audited at commit `6aa1fa8`. Read-only: no source file was changed by this audit.
The plans live here, in `animation-plans/`, because `plans/` already holds the
React audit.

## Recon

- **Stack**: React 19, Vite 8, Tailwind CSS 4. No motion library, no Framer
  Motion, no GSAP, no spring library.
- **Where motion lives**: Tailwind utility classes (`transition-colors`,
  `transition-transform`, `transition`, `animate-spin`), one keyframe
  (`mark-pulse` in `packages/client/src/index.css`), one inline animation in
  `TypingIndicator.tsx`, and a global `prefers-reduced-motion` reset.
- **Tokens**: none for motion. There is no `--ease-*` and no `--duration-*`;
  every transition uses Tailwind's default 150ms and
  `cubic-bezier(0.4, 0, 0.2, 1)`.
- **Personality**: a crisp civic utility for a city service. Calm, fast, no
  bounce, no parallax, no scroll choreography. Motion must stay quiet.
- **Frequency map**:
  - Every answer: waiting marks, streaming text, composer focus ring.
  - Every session: model popup open and close, option highlight, hover states.
  - Rare: error banner, retry, suggested prompts, landing links.

Note: the skill's `AUDIT.md` and `PLAN-TEMPLATE.md` were not available in this
environment (the skill is not installed under `~/.agents/skills`). The values in
the plans are the standard ease-out curve used across this audit
(`cubic-bezier(0.23, 1, 0.32, 1)`, 150ms for small surfaces) and are written out
in full in each plan, so no executor has to guess.

## Findings, ordered by leverage

| #   | Severity | Category             | Location                                  | Finding                                                                                     | Fix summary                                            |
| --- | -------- | -------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | MEDIUM   | Physicality & origin | `components/chat/ModelSelector.tsx:160`   | The model popup appears with no transition and no origin, so it flashes instead of opening  | 150ms fade and 0.96→1 rise from the bottom-left corner |
| 2   | MEDIUM   | Purpose & frequency  | `components/chat/ModelSelector.tsx:177`   | The option highlight fades over 150ms, so the arrow keys feel one step behind               | Remove the transition from the option rows             |
| 3   | LOW      | Accessibility        | `components/chat/ChatInput.tsx:96`        | `transition` includes `box-shadow`, so the focus ring fades in instead of appearing at once | Use `transition-colors`                                |
| 4   | LOW      | Accessibility        | `index.css:145`, `TypingIndicator.tsx:29` | With reduced motion the waiting marks jump to `opacity: 0.2` and almost disappear           | A static `opacity: 0.55` state for `.typing-mark`      |

### Rejected, with reason

- **`transition: all`** is not used anywhere.
- **`animate-spin`** on the send button is `1s linear infinite`: correct.
- **Hover color transitions at 150ms** on links and buttons: correct for this
  tone, and they are on the right property (`transition-colors`).
- **The global reduced-motion reset** (`0.01ms`, `!important`) is a deliberate,
  standard approach. It stays; plan 004 only adds one exception for the marks.
- **No scroll reveals or section entrances on the landing page**: correct for an
  austere civic page at the time of the audit. Changed later on request; see
  "After the audit" below.
- **No per-token animation while the answer streams**: correct. Motion on every
  token would be noise.
- **Auto-scroll**: already uses `auto` while streaming and `smooth` otherwise, so
  it does not queue animations. No change.

## Missed opportunities (additive)

1. **New chat messages could enter** with a 120ms fade and 2px rise. Today they
   pop in. Only new rows would animate; the streaming row would not.
2. **The error banner could enter** the same way. It currently appears and pushes
   the transcript in one frame.
3. **The send button could take a press** (`active:scale-[0.97]`, 100ms). It is
   the most pressed control in the app and gives no touch feedback.
4. **The view switch from landing to chat** is instant. A 120ms fade of the
   content area would soften the jump to a new page.

## After the audit

The landing page was redesigned after this audit, on request of the project
owner:

- `components/landing/Reveal.tsx` fades each section in once, 320ms, 10px rise,
  with the same `cubic-bezier(0.23, 1, 0.32, 1)` curve. It skips the animation
  and shows the content at once when the visitor asks for reduced motion.
- The hero staggers in five blocks at 0, 70, 140, 210 and 280ms.
- Section blocks, question cards and contact rows now carry Lucide icons.

## Plans and order

| Plan                                                                  | Finding | Depends on      | Status |
| --------------------------------------------------------------------- | ------- | --------------- | ------ |
| [001 — model popup entrance](001-model-popup-motion.md)               | 1       | —               | done   |
| [002 — instant keyboard highlight](002-instant-keyboard-highlight.md) | 2       | 001 (same file) | done   |
| [003 — instant composer focus ring](003-composer-focus-instant.md)    | 3       | —               | done   |
| [004 — reduced-motion marks](004-reduced-motion-typing-marks.md)      | 4       | —               | done   |

### Results after execution

- `bun run check` and `bun run build` pass in `packages/client`.
- Popup: `animation-name: popup-in`, `0.15s`,
  `cubic-bezier(0.23, 1, 0.32, 1)`, origin at the bottom-left corner.
- Composer: `transition-property` is colors only; `box-shadow` is gone, so the
  focus ring appears at once.
- Option rows: `transition-duration: 0s`, so the arrow keys move the highlight on
  the same frame.
- Waiting marks: `mark-pulse` normally; with emulated
  `prefers-reduced-motion: reduce` they stop at `opacity: 0.55` and stay visible.
- Not checked: how the 150ms curve feels on a real screen. The computed values
  are right, but the feel-check in each plan still needs a person.

Run 001 before 002: both touch `ModelSelector.tsx`, and 001 adds the animation
token that later motion work should reuse. 003 and 004 are independent.

Each plan ends with:

```bash
cd packages/client && bun run check && bun run build
```

plus a feel-check that names the exact gesture to try and the frame state to look
for. Motion quality cannot be proven by a build, so the feel-check is the real
verification.
