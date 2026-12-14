/** Lowercase text and strip accents, so "Antwerpen" matches "antwerpen". */
export const fold = (text: string): string =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/**
 * Split a text into words of three letters or more, without the words the
 * caller marks as too common to match on.
 */
export const words = (text: string, stopwords: ReadonlySet<string>): string[] =>
  fold(text)
    .split(/[^a-z0-9-]+/)
    .filter((word) => word.length >= 3 && !stopwords.has(word));

/**
 * Split an answer into pieces that keep their whitespace, so a replayed answer
 * still reads as markdown.
 */
export const splitForStream = (text: string): string[] =>
  text.match(/\S+\s*/g) ?? [];
