# Expose the four missing colour tokens so brand, success, error-text and hover fills render

Written against: `bb6ed14`

## Evidence chain

- Surface: `/` — the whole WonderWorld Chat client (`packages/client`). Affected states: nav and footer links, chat input focus, model selector trigger and option highlight, suggested prompt chips, copy button hover, user message bubble, send button, online connection badge, error banner.
- Problem: four colour tokens are declared in the theme but never mapped into `@theme inline`, so the utilities that consume them generate no CSS. `bg-glass-bg-active` is a no-op in twelve places, `text-button-text` in three, `text-success` in two, `text-error-foreground` in one.
- Design evidence:
  - `packages/client/src/index.css:6` opens `@theme inline`, the only block that turns `--*` variables into Tailwind utilities. It maps `--glass-bg`, `--glass-border`, `--error` (`:26`), `--warning` (`:27`), `--status-success-bg` (`:41`), but not `--glass-bg-active` (`:97`, `.dark` `:163`), `--error-foreground` (`:105`, `:171`), `--success` (`:107`, `:173`) or `--button-text` (`:110`, `:176`).
  - Built output of the current commit (`cd packages/client && bun run build` → `dist/assets/index-Dx9feEV7.css`) declares `--button-text`, `--error-foreground`, `--glass-bg-active` and `--success`, but contains no `.text-button-text`, `.text-error-foreground`, `.text-success` or `.bg-glass-bg-active` selector. `.text-warning`, `.text-error` and `.bg-status-success-bg` do exist, which proves the mapping step is the missing link, not the build.
- Owner: `packages/client/src/index.css`, `@theme inline` block.
- Scope and affected surfaces: `App.tsx:30,37,74`; `components/chat/ChatInput.tsx:88,146`; `components/chat/ChatMessages.tsx:82,105,106,125,130`; `components/chat/ModelSelector.tsx:121,152,153`; `components/chat/SuggestedPrompts.tsx:17`; `components/chat/ConnectionStatusBadge.tsx:24`; `components/chat/ErrorBanner.tsx:11`.
- Uncertainty: none. The token values already exist in both `:root` and `.dark`; only the mapping is absent.

## Design decision

Complete the theme mapping instead of changing the components. The interface already names the intended colour for each state — dark text on brand fill (`--button-text`), green success (`--success`), near-white error banner text (`--error-foreground`), and a raised glass fill (`--glass-bg-active`). Adding the four missing `@theme inline` entries makes those names resolve, so no component class changes and no new tokens are needed.

## Reuse

- `--glass-bg-active`, `--button-text`, `--success`, `--error-foreground` — already defined in `src/index.css` `:root` and `.dark`.
- Mapping pattern to copy: `--color-warning: var(--warning);` (`index.css:27`).
- Exemplar consumer that already works: `bg-status-success-bg` in `components/chat/ConnectionStatusBadge.tsx:39`.

## Changes

1. `packages/client/src/index.css` — inside the `@theme inline` block, add four lines next to their siblings:
   - after `--color-glass-border: var(--glass-border);`: `--color-glass-bg-active: var(--glass-bg-active);`
   - after `--color-error: var(--error);`: `--color-error-foreground: var(--error-foreground);`
   - after `--color-warning: var(--warning);`: `--color-success: var(--success);`
   - after `--color-brand-ring: var(--brand-ring);`: `--color-button-text: var(--button-text);`
   - Change: only additive mapping lines. Keep two-space indentation and the existing order.
   - Preserve: every existing token declaration and value in `:root` and `.dark`; all component class names.
   - Verify: the built stylesheet contains selectors for all four utilities.

## Scope

- Inherit: all consumers listed in the evidence chain.
- Verify: disabled send button (`disabled:opacity-40`), user bubble text on `--brand-primary`, online badge icon, error banner text on the red surface, and the model selector option highlight in the open dropdown.
- Exclude: no component edits, no value changes, no new tokens, no shadcn variable cleanup.

## Validation

- Product: open the chat, hover a nav link and a prompt chip, focus the input, open the model selector, send one message, and break the server to trigger the error banner. Each interactive state shows a visible fill change; the online badge icon is green; the error banner text is near-white; the send arrow and user bubble text are dark.
- Interface: empty, conversation, typing, error, and all four connection states; viewport widths below and above `sm` (640px).
- System: the utilities come from the theme layer, so no component gains a local colour workaround.
- Repository: `cd packages/client && bun run build` → success, then `grep -o -E '\.(bg-glass-bg-active|text-button-text|text-success|text-error-foreground)' dist/assets/*.css | sort -u` → all four names present.

## Stop conditions

- Stop if a fourth family of colours turns out to be missing too, or if a token value in `:root` conflicts with what the component clearly needs; report instead of choosing a new value.

## Design documentation

- After acceptance and validation: record in `README.md` that colour utilities come from `@theme inline` and that every `--<name>` token needs a matching `--color-<name>` entry; destination is the client styling bullet under "Client app (`packages/client`)".
