# Give chat messages their documented markdown typography

Written against: `bb6ed14`

## Evidence chain

- Surface: `/` — message list inside `ChatBot` (`packages/client`). Affected states: assistant answers and user messages that contain paragraphs, lists, code, links or headings.
- Problem: the message wrapper applies `prose` / `prose-invert` / `prose-sm` and eight `prose-*` overrides, but the typography plugin is not installed or registered, so none of those classes exist. Markdown renders as unstyled flow text: paragraphs have no spacing, `pre` and `code` get no surface, links get no brand colour.
- Design evidence:
  - `packages/client/src/components/chat/ChatMessages.tsx:109` declares the intended treatment: `prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:rounded-2xl prose-pre:bg-surface-muted prose-pre:p-4 prose-code:rounded-md prose-code:bg-surface-subtle prose-code:px-1.5 prose-code:py-0.5 prose-code:text-brand-primary prose-a:text-brand-primary prose-a:no-underline hover:prose-a:underline`.
  - `README.md` states "markdown message rendering" and "markdown answers" as product features.
  - `packages/client/package.json` lists no `@tailwindcss/typography`; `node_modules/@tailwindcss` contains only `vite`; `src/index.css` has no `@plugin` directive.
  - The current build (`dist/assets/index-Dx9feEV7.css`) contains zero `.prose*` selectors, while `--color-surface-muted`, `--color-surface-subtle` and `--color-brand-primary` are mapped and available to the prose overrides.
- Owner: `packages/client/src/index.css` (plugin registration) and `packages/client/package.json` (dependency).
- Scope and affected surfaces: both roles, through the shared wrapper in `ChatMessages.tsx`; the same wrapper is used by `AssistantMessageContent`.
- Uncertainty: the plugin version must be the one that supports this Tailwind major (v4). Install the latest `@tailwindcss/typography` from the registry; do not pin an old minor.

## Design decision

Register the typography plugin so the existing `prose` contract in `ChatMessages.tsx` becomes effective. The component already states the full intended result, including brand-coloured inline code and links and a muted code surface, so the plan adds the missing plugin and changes nothing in the component.

## Reuse

- `prose`, `prose-invert`, `prose-sm` and every `prose-*` modifier already written at `ChatMessages.tsx:109`.
- Theme utilities the overrides rely on: `--color-surface-muted`, `--color-surface-subtle`, `--color-brand-primary` (`index.css` `@theme inline`).
- Exemplar of the intended code surface inside the app: `bg-surface-muted` on card-like panels.

## Changes

1. `packages/client/package.json`
   - Change: add `@tailwindcss/typography` to `devDependencies` at the latest v4-compatible release.
   - Preserve: all existing dependency versions and the `bun` workspace layout.
   - Verify: the package resolves in `packages/client/node_modules`.
2. `packages/client/src/index.css`
   - Change: add `@plugin "@tailwindcss/typography";` directly below the two existing `@import` lines and above `@custom-variant`.
   - Preserve: `@import "tailwindcss"`, `@import "tw-animate-css"`, the `@custom-variant`, the `@theme inline` block and all utilities.
   - Verify: the built stylesheet contains `.prose` base rules and the inverted variant.

## Scope

- Inherit: every message bubble, both roles, current and future.
- Verify: an answer with a bulleted list, a fenced code block, an inline `code` span and a link; a long paragraph; the empty state (unchanged).
- Exclude: no change to the class list at `ChatMessages.tsx:109`, no restyling of the bubbles themselves, no global `prose` on `body`.

## Validation

- Product: send a prompt that returns a list plus inline code, and confirm paragraph spacing, a muted code block with rounded corners, brand-coloured inline code and links, and readable inverted colours on the dark glass bubble.
- Interface: conversation state at narrow (<640px) and wide widths; long answers in the scroll container; reduced-motion behaviour unchanged.
- System: the plugin supplies the only prose styles; no hand-written paragraph CSS is added.
- Repository: `cd packages/client && bun run build` → success, then `grep -c '\.prose' dist/assets/*.css` → non-zero. Also run `bun run check` (typecheck + ESLint) → passes.

## Stop conditions

- Stop if the latest `@tailwindcss/typography` does not support the installed Tailwind version, or if adding the plugin changes non-message typography anywhere else; report the conflict instead of pinning a downgrade.

## Design documentation

- After acceptance and validation: note in `README.md` under the client styling bullet that markdown answers are styled with `@tailwindcss/typography` prose classes; destination is the "Client app (`packages/client`)" section.
