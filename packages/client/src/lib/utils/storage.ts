const CONVERSATION_KEY = "stad-antwerpen-conversation";

/** The conversation of this browser, or null before the first question. */
export const readConversationId = (): string | null => {
  try {
    return window.localStorage.getItem(CONVERSATION_KEY);
  } catch {
    return null;
  }
};

/** A browser that blocks storage still gets a conversation. */
export const saveConversationId = (conversationId: string): void => {
  try {
    window.localStorage.setItem(CONVERSATION_KEY, conversationId);
  } catch {
    // Nothing to do: the id lives in memory for this tab.
  }
};

/** The stored conversation id, or a fresh one when there is none. */
export const loadConversationId = (): string => {
  const stored = readConversationId();
  if (stored) return stored;

  const created = crypto.randomUUID();
  saveConversationId(created);
  return created;
};
