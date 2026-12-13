const WEEKDAYS = [
  "zondag",
  "maandag",
  "dinsdag",
  "woensdag",
  "donderdag",
  "vrijdag",
  "zaterdag",
] as const;

type Weekday = (typeof WEEKDAYS)[number];
type Week = Partial<Record<Weekday, string>>;
type HoursMap = Map<string, Week>;

const HOURS_LINE =
  /^-\s+(zondag|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag):\s*(.+?)\s*$/;
const COUNTER_LINE = /^\|\s*([^|]+?)\s*\|\s*(regioloket|stadsloket)\s*\|/;

const sectionOf = (markdown: string, title: string): string => {
  const start = markdown.indexOf(`## ${title}`);
  if (start === -1) return "";

  const rest = markdown.slice(start + 3);
  const end = rest.indexOf("\n## ");
  return end === -1 ? rest : rest.slice(0, end);
};

/** Read the opening hours out of the city data file. */
const parseHours = (markdown: string): HoursMap => {
  const hours: HoursMap = new Map();
  let current: string | null = null;

  for (const line of sectionOf(markdown, "Openingsuren loketten").split(
    /\r?\n/
  )) {
    const heading = line.match(/^###\s+(.+?)(?:\s+\([^)]*\))?\s*$/);
    const name = heading?.[1]?.trim();
    if (name) {
      current = name;
      hours.set(name, {});
      continue;
    }

    const entry = line.match(HOURS_LINE);
    if (!current || !entry) continue;

    const day = entry[1] as Weekday;
    const week = hours.get(current);
    if (week) week[day] = entry[2] ?? "";
  }

  return hours;
};

/** Names of the counters that have no hours in the data file. */
const parseCountersWithoutHours = (
  markdown: string,
  hours: HoursMap
): string[] =>
  sectionOf(markdown, "Loketten")
    .split(/\r?\n/)
    .map((line) => line.match(COUNTER_LINE)?.[1])
    .filter((name): name is string => Boolean(name))
    .filter((name) => !hours.has(name));

const nlWeekday = (date: Date) =>
  new Intl.DateTimeFormat("nl-BE", {
    weekday: "long",
    timeZone: "Europe/Brussels",
  }).format(date);

const shortDate = (date: Date) =>
  new Intl.DateTimeFormat("nl-BE", {
    day: "numeric",
    month: "long",
    timeZone: "Europe/Brussels",
  }).format(date);

const label = (offset: number) =>
  offset === 0 ? "vandaag" : offset === 1 ? "morgen" : "overmorgen";

const weekdayIndex = (date: Date) => {
  const name = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "Europe/Brussels",
  }).format(date);

  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return map[name] ?? 0;
};

/** One short line per counter: the days it opens and the days it closes. */
const weekLine = (name: string, week: Week): string => {
  const open = WEEKDAYS.filter((day) => {
    const value = week[day];
    return value && value.toLowerCase() !== "gesloten";
  }).map((day) => `${day} ${week[day]}`);

  if (open.length === 0) return `- ${name}: alle dagen gesloten.`;

  const closed = WEEKDAYS.filter(
    (day) => !open.some((row) => row.startsWith(day))
  );

  return `- ${name}: ${open.join(", ")}.${
    closed.length > 0
      ? ` Gesloten op ${closed.map((day) => day).join(", ")}.`
      : ""
  }`;
};

const dayLine = (
  offset: number,
  hours: HoursMap,
  unknown: string[]
): string => {
  const date = new Date(Date.now() + offset * 86_400_000);
  const day = WEEKDAYS[weekdayIndex(date)] ?? "zondag";

  const open: string[] = [];
  const closed: string[] = [];

  for (const [name, week] of hours) {
    const value = week[day];
    if (!value || value.toLowerCase() === "gesloten") {
      closed.push(name);
    } else {
      open.push(`${name} ${value}`);
    }
  }

  const parts = [
    open.length > 0 ? `open: ${open.join(", ")}` : "",
    closed.length > 0 ? `gesloten: ${closed.join(", ")}` : "",
    unknown.length > 0 ? `uren niet beschikbaar: ${unknown.join(", ")}` : "",
  ].filter(Boolean);

  return `- ${label(offset)}, ${nlWeekday(date)} ${shortDate(date)}: ${parts.join(". ")}.`;
};

/**
 * Build the opening-hours part of the prompt from the weekly lists in the data
 * file. The model gets one compact week line per counter and the state of each
 * counter for today, tomorrow and the day after, so it never has to read a
 * wide table or work out which weekday a date is.
 */
export const buildOpeningSection = (markdown: string): string => {
  const hours = parseHours(markdown);
  if (hours.size === 0) return "";

  const unknown = parseCountersWithoutHours(markdown, hours);

  return [
    "## Openingsuren loketten (samengevat)",
    ...Array.from(hours, ([name, week]) => weekLine(name, week)),
    ...unknown.map((name) => `- ${name}: uren niet beschikbaar.`),
    "",
    "De openingsuren van vandaag, morgen en overmorgen:",
    ...[0, 1, 2].map((offset) => dayLine(offset, hours, unknown)),
    "",
    "Op zon- en feestdagen zijn de loketten gesloten. De uren komen van antwerpen.be (december 2026) en kunnen wijzigen.",
  ].join("\n");
};

/** Replace the raw hours section with the generated summary. */
export const withOpeningSummary = (markdown: string): string => {
  const section = sectionOf(markdown, "Openingsuren loketten");
  const summary = buildOpeningSection(markdown);

  if (!section || !summary) return markdown;

  return markdown.replace(`## ${section}`, `${summary}\n`);
};
