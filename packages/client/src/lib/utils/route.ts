/** The two views of the app. There is no router; the hash picks the view. */
export type View = "start" | "gesprek";

export const getView = (): View =>
  window.location.hash.startsWith("#/gesprek") ? "gesprek" : "start";

/** The question in a `#/gesprek?q=...` link, or null. */
export const getPromptFromHash = (): string | null => {
  const query = window.location.hash.split("?")[1];
  const value = new URLSearchParams(query ?? "").get("q")?.trim();
  return value ? value : null;
};
