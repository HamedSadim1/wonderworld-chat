import { fold, words } from "./text.js";

type Section = {
  title: string;
  body: string;
};

const STOPWORDS = new Set([
  "aan",
  "bij",
  "dan",
  "dat",
  "de",
  "den",
  "der",
  "des",
  "die",
  "dit",
  "een",
  "en",
  "er",
  "ge",
  "haar",
  "heb",
  "het",
  "hoe",
  "hun",
  "ik",
  "in",
  "is",
  "je",
  "kan",
  "me",
  "men",
  "met",
  "mij",
  "mijn",
  "na",
  "naar",
  "nog",
  "of",
  "om",
  "ons",
  "ook",
  "op",
  "te",
  "tot",
  "uit",
  "van",
  "veel",
  "voor",
  "waar",
  "wanneer",
  "wat",
  "wel",
  "welk",
  "wie",
  "wij",
  "zal",
  "ze",
  "zei",
  "zelf",
  "zich",
  "zij",
  "zijn",
  "zo",
  "zou",
]);

/** Words a visitor uses that do not appear in the data file. */
const ALIASES: Record<string, string[]> = {
  afval: ["container", "vuilnis", "ophaling"],
  auto: ["rijbewijs"],
  bel: ["telefoon", "contact"],
  bellen: ["telefoon", "contact"],
  betalen: ["prijs", "kost"],
  container: ["afval"],
  eid: ["identiteitskaart"],
  identiteit: ["identiteitskaart"],
  kaart: ["identiteitskaart", "kids-id"],
  kind: ["kids-id"],
  kinderen: ["kids-id"],
  kids: ["kids-id"],
  kost: ["prijs", "euro"],
  kosten: ["prijs", "euro"],
  melden: ["melding"],
  melding: ["meldingen"],
  parkeer: ["parkeren"],
  parkeeren: ["parkeren"],
  parkeren: ["parkeerplaats", "parking", "bewonerskaart"],
  parkeerplaats: ["parkeren", "parking"],
  parking: ["parkeren", "parkeerplaats"],
  paspoort: ["reispas", "reizen"],
  prijs: ["euro", "kost"],
  reis: ["reispas", "reizen", "paspoort"],
  reizen: ["reispas", "paspoort"],
  reispas: ["paspoort", "reizen"],
  rijbewijs: ["auto"],
  telefoon: ["contact"],
  uur: ["open", "uren"],
  uren: ["open", "openingsuren", "gesloten"],
  verhuizen: ["adreswijziging", "adres"],
  vuilnis: ["afval", "container"],
};

const splitSections = (markdown: string): Section[] => {
  const sections: Section[] = [];
  let current: Section | null = null;

  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith("## ")) {
      if (current) sections.push(current);
      current = { title: line.slice(3).trim(), body: `${line}\n` };
      continue;
    }

    if (line.startsWith("### ")) {
      if (current) sections.push(current);
      current = { title: line.slice(4).trim(), body: `${line}\n` };
      continue;
    }

    if (current) current.body += `${line}\n`;
  }

  if (current) sections.push(current);
  return sections;
};

const scoreSection = (section: Section, terms: string[]): number => {
  const title = fold(section.title);
  const body = fold(section.body);
  let score = 0;

  for (const term of terms) {
    if (title.includes(term)) score += 4;
    else if (body.includes(term)) score += 1;
  }

  return score;
};

/**
 * Pick the parts of the city data that a question needs. A small model loses
 * the answer in a long prompt, so we send a few relevant sections instead of
 * the whole file. When nothing matches, the whole file goes in.
 */
export const selectContext = (
  markdown: string,
  prompt: string,
  maxCharacters = 7000
): string => {
  const sections = splitSections(markdown);
  if (sections.length === 0) return markdown;

  const baseTerms = words(prompt, STOPWORDS);
  const terms = [
    ...baseTerms,
    ...baseTerms.flatMap((term) => ALIASES[term] ?? []),
  ];

  const scored = sections
    .map((section) => ({ section, score: scoreSection(section, terms) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return markdown;

  const picked: Section[] = [];
  let length = 0;
  const limit = 3;

  for (const entry of scored) {
    if (picked.length >= limit) break;
    if (length + entry.section.body.length > maxCharacters) continue;
    picked.push(entry.section);
    length += entry.section.body.length;
  }

  if (picked.length === 0) return markdown;

  // The price table is the only place a price lives, so it travels with every
  // prompt: a document answer often needs one line from it.
  if (!picked.some((section) => section.title.startsWith("Prijzen"))) {
    const prices = sections.find((section) =>
      section.title.startsWith("Prijzen")
    );
    if (prices) picked.push(prices);
  }

  // Keep the file order, but put the opening hours last: that is the section
  // most date questions need, and the end of the prompt carries more weight.
  const ordered = sections.filter(
    (section) =>
      picked.includes(section) &&
      !section.title.startsWith("Openingsuren loketten")
  );
  const hours = picked.find((section) =>
    section.title.startsWith("Openingsuren loketten")
  );

  return [...ordered, ...(hours ? [hours] : [])]
    .map((section) => section.body.trimEnd())
    .join("\n\n");
};
