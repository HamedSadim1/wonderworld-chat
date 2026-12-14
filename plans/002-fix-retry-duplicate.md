# 002 — Retry must not add the question twice

**Commit:** `6bb4208`
**Severity:** HIGH (user-visible bug)
**Category:** Bugs & correctness
**Rule:** none (logic bug found by reading; the scanner has no rule for it)

## Why

When a request fails, `ChatBot` keeps the visitor's question in the list and
shows the error banner. The retry button sends the same question again — and
`onSubmit` always prepends a new user message. The visitor sees the question
twice.

Current code, `packages/client/src/components/chat/ChatBot.tsx`:

```tsx
const onSubmit = async ({ prompt }: ChatFormData) => {
  isNearBottomRef.current = true;

  try {
    setError("");
    playAudioSafe(popAudio);

    setMessages((prev) => [
      ...prev,
      { role: "user", content: prompt, timestamp: new Date() },
    ]);
    ...
```

```tsx
const handleRetry = () => {
  setError("");
  const lastUserMessage = [...messages]
    .reverse()
    .find((msg) => msg.role === "user");
  if (lastUserMessage) {
    void onSubmit({ prompt: lastUserMessage.content, model: selectedModel });
  }
};
```

## Target

Add an option to `onSubmit` that skips the user message, and use it on retry.

```tsx
type SubmitOptions = {
  appendUserMessage?: boolean;
};

const onSubmit = async (
  { prompt }: ChatFormData,
  { appendUserMessage = true }: SubmitOptions = {}
) => {
  isNearBottomRef.current = true;

  try {
    setError("");
    playAudioSafe(popAudio);

    if (appendUserMessage) {
      setMessages((prev) => [
        ...prev,
        { role: "user", content: prompt, timestamp: new Date() },
      ]);
    }

    setIsAssistantTyping(true);
    ...
```

```tsx
const handleRetry = () => {
  setError("");
  const lastUserMessage = [...messages]
    .reverse()
    .find((msg) => msg.role === "user");
  if (lastUserMessage) {
    void onSubmit(
      { prompt: lastUserMessage.content, model: selectedModel },
      { appendUserMessage: false }
    );
  }
};
```

Leave every other call site as it is. `ChatInput` and `ChatFooter` call the
submit handler with one argument, so the new optional parameter needs no change
there.

## Steps

1. Open `packages/client/src/components/chat/ChatBot.tsx`.
2. Add the `SubmitOptions` type above the `ChatBot` component.
3. Change the `onSubmit` signature to the target above.
4. Wrap the `setMessages` call that adds the user message in
   `if (appendUserMessage)`.
5. Change `handleRetry` to pass `{ appendUserMessage: false }`.
6. Check that the auto-send effect still calls
   `submitRef.current({ prompt: initialPrompt, model: selectedModel })` with no
   second argument.
7. Run the checks.

## Scope

- Only `packages/client/src/components/chat/ChatBot.tsx`.
- Do not change the error handling, the SSE parsing, or the streaming logic.
- Do not remove the failed question from the list: the visitor must still see
  what was asked.

## Verification

Mechanical:

```bash
cd packages/client && bun run check && bun run build
```

Behavioral:

1. Stop the server (or point the client at a wrong port) and ask a question. The
   error banner appears.
2. Press "Opnieuw proberen" after the server is back.
3. Expect: still one question in the list, and one answer under it.
4. Ask a normal new question and confirm it is added once.

## Risk

Low. The default keeps today's behavior for every existing caller.
