# 004 — Give the question box a real label

**Commit:** `6bb4208`
**Severity:** MEDIUM (accessibility, main control)
**Category:** Accessibility
**Rule:** `react-doctor/control-has-associated-label`

## Canonical fix (react.doctor)

> Give the control a persistent accessible name. Prefer visible text or an
> associated `<label>`; use `aria-label` for a truly icon-only control. A native
> `title` may satisfy this detector but is a weak sole name. Verify name, role,
> state, and value in the rendered accessibility tree.

## Why

The textarea in `ChatInput` has a placeholder and a labelled `form`, but no
label of its own. Placeholders disappear when the visitor types, and the form's
`aria-label` names the form, not the textarea. A screen reader announces an
unlabelled multiline text field.

Current code, `packages/client/src/components/chat/ChatInput.tsx`:

```tsx
<textarea
  {...rest}
  id="chat-prompt"
  name="prompt"
  ref={(element) => {
    ref(element);
    textareaRef.current = element;
  }}
  className="block max-h-40 w-full ..."
  placeholder={NL.chat.placeholder}
  ...
```

The string for the label already exists: `NL.chat.inputAriaLabel` ("Vraag aan de
stadsassistent").

## Target

Add one visually hidden `<label>` as the first child of the form, before the
textarea:

```tsx
<form
  onSubmit={handleFormSubmit}
  className="rounded-control border border-hairline bg-paper px-3 pb-2 pt-2.5 transition focus-within:border-red focus-within:ring-1 focus-within:ring-red/20"
  aria-label={NL.chat.inputAriaLabel}
>
  <label htmlFor="chat-prompt" className="sr-only">
    {NL.chat.inputAriaLabel}
  </label>

  <textarea
    ...
```

Leave the placeholder as it is: it is a hint, not the label.

## Steps

1. Open `packages/client/src/components/chat/ChatInput.tsx`.
2. Insert the label element directly inside `<form>`, before `<textarea>`.
3. Run the checks.
4. Check the accessibility tree: the textarea must have the name "Vraag aan de
   stadsassistent" and the role "textbox".

## Scope

- Only `packages/client/src/components/chat/ChatInput.tsx`.
- Do not change `NL.chat` strings.
- Do not add `aria-labelledby` to the form as well; the form keeps its
  `aria-label`.

## Verification

Mechanical:

```bash
cd packages/client && bun run check && bun run build
```

Behavioral:

1. Open `http://localhost:5173/#/gesprek` and open Chrome DevTools → Elements →
   Accessibility pane, select the textarea.
2. Expect `name: "Vraag aan de stadsassistent"`, `role: textbox`,
   `multiline: true`.
3. Tab to the textarea: it receives focus and no visible label is added to the
   design (the label is `sr-only`).
