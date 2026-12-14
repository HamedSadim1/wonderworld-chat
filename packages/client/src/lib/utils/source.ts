export type AnswerSource = { url: string; label: string };

const MARKDOWN_LINK = /\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g;
const CITY_URL =
  /(?:https?:\/\/)?(?:www\.)?(?:[a-z0-9-]+\.)*antwerpen\.be(?:\/[^\s)\]|,]*)?/gi;

/** The city sites an answer may cite. */
const isCityUrl = (url: string) => {
  try {
    const host = new URL(url).hostname;
    return host === "antwerpen.be" || host.endsWith(".antwerpen.be");
  } catch {
    return false;
  }
};

const shorten = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const trimEnd = (url: string) => url.replace(/[.,;:!?]+$/, "");

/**
 * The first city page an answer links to, so the source can stand on its own
 * line under the answer instead of only inside the markdown text.
 * An email address such as info@antwerpen.be is not a page.
 */
export const findAnswerSource = (markdown: string): AnswerSource | null => {
  MARKDOWN_LINK.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = MARKDOWN_LINK.exec(markdown)) !== null) {
    const text = match[1]?.trim() ?? "";
    const url = match[2];
    if (!url || !isCityUrl(url)) continue;

    const isUrlText = text.startsWith("http");
    return { url, label: text && !isUrlText ? text : shorten(url) };
  }

  CITY_URL.lastIndex = 0;

  while ((match = CITY_URL.exec(markdown)) !== null) {
    const raw = trimEnd(match[0]);
    if (!raw) continue;

    const before = match.index > 0 ? markdown[match.index - 1] : " ";
    // Skip a host that sits inside a mail address or another word.
    if (before && /[\w@./-]/.test(before)) continue;

    // A bare host without a path says too little to be a source.
    const hasPath = raw.includes("/");
    const hasPrefix = /^(https?:|www\.)/i.test(raw);
    if (!hasPath && !hasPrefix) continue;

    const url = /^https?:/i.test(raw) ? raw : `https://${raw}`;
    if (!isCityUrl(url)) continue;

    return { url, label: shorten(url) };
  }

  return null;
};
