# Load the two typefaces the interface declares

Written against: `bb6ed14`

## Evidence chain

- Surface: `/` — all body text of the WonderWorld Chat client (`packages/client`): nav, header, messages, input, footer.
- Problem: `body` declares `"Space Grotesk", "Inter", system-ui, …`, but neither family is ever loaded, so visitors see the system font. The declared typographic identity never reaches the screen.
- Design evidence:
  - `packages/client/src/index.css`, base layer: `font-family: "Space Grotesk", "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;`
  - `packages/client/index.html` has no font stylesheet link and no preconnect.
  - `src/index.css` has no `@font-face` rule; `src/` and `public/` contain no font file; `package.json` has no font package.
- Owner: `packages/client/src/main.tsx` (asset imports) and `packages/client/package.json`.
- Scope and affected surfaces: the whole client inherits `body` typography; no component sets its own family.
- Uncertainty: none about the outcome. Delivery method is fixed by this plan (self-hosted variable fonts); do not switch to a hosted stylesheet.

## Design decision

Load "Space Grotesk" and "Inter" as self-hosted variable fonts and import them before the app stylesheet. The fonts are already the documented first and second choice in `index.css`, so the CSS stays untouched and the build serves the files locally, with no third-party request.

## Reuse

- Existing `font-family` declaration in `src/index.css` base layer — keep it as is.
- Existing entry point `src/main.tsx`, which already imports `./index.css`; add the font imports above that line.

## Changes

1. `packages/client/package.json`
   - Change: add `@fontsource-variable/space-grotesk` and `@fontsource-variable/inter` to `dependencies` at the latest release.
   - Preserve: all other dependencies and the workspace layout.
   - Verify: both packages resolve in `packages/client/node_modules`.
2. `packages/client/src/main.tsx`
   - Change: import `@fontsource-variable/space-grotesk` and `@fontsource-variable/inter` before `import "./index.css";`.
   - Preserve: `StrictMode`, the `createRoot` call and the existing stylesheet import order relative to each other.
   - Verify: the built stylesheet contains `@font-face` rules and `dist/assets` contains `.woff2` files.

## Scope

- Inherit: every text node in the client.
- Verify: nav eyebrow with wide letter spacing, chat header, message bubbles, input placeholder, footer, and the model selector.
- Exclude: no weight, size or tracking changes; no `@font-face` written by hand; no hosted font stylesheet; no change to the fallback stack.

## Validation

- Product: load the page and confirm the visible typeface is Space Grotesk by comparing a headline with the system-font fallback; text must not flash unstyled or overflow.
- Interface: widths below and above `sm`; Dutch copy with diacritics renders correctly.
- System: only the two declared families are added; the CSS fallback stack still ends in `sans-serif`.
- Repository: `cd packages/client && bun run build` → success, then `ls dist/assets/*.woff2` → files present and `grep -c '@font-face' dist/assets/*.css` → non-zero. Also run `bun run check` → passes.

## Stop conditions

- Stop if the packages do not publish a variable cut with the normal weight range, or if the added font files push the client bundle far beyond the current size budget; report the measured difference instead of silently choosing a different family.

## Design documentation

- After acceptance and validation: record in `README.md` that Space Grotesk and Inter are self-hosted through Fontsource; destination is the "Client app (`packages/client`)" styling bullet.
