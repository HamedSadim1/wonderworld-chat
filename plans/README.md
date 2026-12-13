# React improvement plans — Stad Antwerpen chat client

Audited at commit `6bb4208`. Read-only audit: no source file was changed.

## Scan status

`npx react-doctor@latest --json --json-out react-doctor-report.json` ran, but it
could not analyze the code on this machine:

- `projects[0].complete: false`, `analyzedFileCount: 0`
- `skippedChecks: ["lint"]`, reason: `Failed to run oxlint: Cannot find native
binding` (`@oxlint/binding-wasm32-wasi` missing in the npx cache).

The `score: 100` in that report is therefore meaningless. Every finding below
comes from reading the source and the rendered UI, not from the scanner. Run the
scan again on a machine where oxlint loads before you trust a score.

Repo facts: Vite 8, React 19.3, TypeScript, Tailwind 4, no React Compiler, no
router (hash state), no state library, no TanStack Query, 29 source files.

## Findings, ordered by leverage

| #   | Severity | Category        | Location                                                | Rule                                   | Finding                                                                                                                            | Fix summary                                                          |
| --- | -------- | --------------- | ------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1   | HIGH     | Performance     | `components/chat/ChatMessages.tsx`                      | `no-locale-format-in-render` (related) | Every SSE chunk re-renders the list and re-parses every answer with `ReactMarkdown`; a new `Intl` formatter per message per render | Memoize one row per message; hoist the formatter                     |
| 2   | HIGH     | Bugs            | `components/chat/ChatBot.tsx` (`handleRetry`)           | none                                   | Retry adds the question to the transcript a second time                                                                            | Add `appendUserMessage` option; retry passes `false`                 |
| 3   | HIGH     | Accessibility   | `components/chat/ModelSelector.tsx`                     | `aria-role` (related)                  | Invalid listbox: `ul`/`li`/`button` inside `role="listbox"`; no `aria-activedescendant`; hard-coded id                             | Real listbox with `role="option"` divs, focus moved in, `useId`      |
| 4   | MEDIUM   | Accessibility   | `components/chat/ChatInput.tsx`                         | `control-has-associated-label`         | The textarea has only a placeholder as a name                                                                                      | Add an `sr-only` `<label for="chat-prompt">`                         |
| 5   | MEDIUM   | Bugs            | `components/chat/ChatBot.tsx` (`onSubmit`)              | none                                   | The chat fetch has no client timeout; a dead connection leaves the typing indicator up to the 300 s server limit                   | Add `AbortSignal.timeout` or a timer that aborts and shows the error |
| 6   | MEDIUM   | Accessibility   | `App.tsx` (`openChat`)                                  | none                                   | After "Stel je vraag" the focus stays on the landing page; keyboard users must tab through the header again                        | Move focus to the question box when the chat view opens              |
| 7   | LOW      | Performance     | `components/chat/ChatBot.tsx`                           | none                                   | Health check and model list keep polling every 30 s while the chat is hidden on the landing page                                   | Skip polling when the document is hidden, or unmount the chat late   |
| 8   | LOW      | Maintainability | `types/chat.ts`, `components/chat/ChatInput.tsx`        | none                                   | `ChatFormData.model` is set in the form but the request uses `selectedModel` state                                                 | Drop the field or read it on submit                                  |
| 9   | LOW      | Maintainability | `lib/constants.ts` vs `server/prompts/StadAntwerpen.md` | none                                   | Counter addresses and hours exist twice; they can drift apart                                                                      | Generate one from the other, or move both to one JSON file           |

### Rejected / observations

- `key` uses the array index (`ChatMessages`): safe here. The list only appends,
  and the only removal trims the last element.
- `no-locale-format-in-render` is gated to `react, ssr`. This is a client-only
  Vite app with an explicit locale, so the SSR mismatch does not apply. The
  formatter is still hoisted in plan 001, as an allocation fix.
- `// eslint-disable-next-line react-hooks/exhaustive-deps` in the auto-send
  effect is deliberate; not reported.

## Missed opportunities (additive, not defects)

1. **Error boundary around the chat panel.** A render error in `ChatMessages`
   (for example from markdown parsing) blanks the whole page today.
2. **Stop button while streaming.** `abortControllerRef` already exists but only
   a new submit aborts the old request. A visible "Stop" gives control back and
   saves CPU on a slow local model.
3. **One source for the city data.** The rail and landing data are a copy of the
   server file. Generate `CITY` from the markdown at build time, or serve it from
   `GET /api/city`.
4. **Persist the conversation in `sessionStorage`.** A refresh loses the chat;
   the `conversationId` is already stable per mount.

## Plans and execution order

| Plan                                                        | Finding | Depends on | Status |
| ----------------------------------------------------------- | ------- | ---------- | ------ |
| [001 — memoize chat messages](001-memoize-chat-messages.md) | 1       | —          | done   |
| [002 — fix retry duplicate](002-fix-retry-duplicate.md)     | 2       | —          | done   |
| [003 — model picker ARIA](003-model-selector-aria.md)       | 3       | —          | done   |
| [004 — question box label](004-chat-input-label.md)         | 4       | —          | done   |

### Results after execution

- `bun run check` and `bun run build` pass in `packages/client`.
- Plan 002: checked in the browser. With the network offline, one question and
  the error banner appear. After "Opnieuw proberen" with the network back, there is
  still one question, and the answer with the Borgerhout address streams in.
- Plan 003: checked in the browser. The popup opens, focus moves to the selected
  option (`role=option`, `aria-selected=true`), two options are listed, and
  ArrowDown keeps focus clamped at the last option.
- Plan 004: checked in the browser. The textarea reports the label "Vraag aan de
  stadsassistent".
- Plan 001: verified by code and by the other checks only. The Profiler recording
  was not made: the change is mechanical (a `memo` row and a hoisted formatter),
  and no re-render count was measured.

The four plans touch different files and can run in any order. Run 002 first if
you can only do one: it is small and removes a bug the visitor sees. 001 is the
one that matters most for a long conversation.

Every plan ends with:

```bash
cd packages/client && bun run check && bun run build
```

and a short behavioral check (Profiler, keyboard walk, or the accessibility
tree). Re-run `npx react-doctor@latest packages/client/src` afterwards; if the
scan still reports `analyzedFileCount: 0`, the scan is unavailable, not clean.
