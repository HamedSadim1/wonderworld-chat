/**
 * Move focus to the chat title after the view changes, so a screen reader
 * announces the new page.
 */
export const focusChatTitle = (): void => {
  requestAnimationFrame(() => {
    document.getElementById("chat-title")?.focus();
  });
};
