import {
  LOKETTEN,
  WEEKDAYS,
  type Loket,
  type WeekdayKey,
} from "../../shared/index.js";
import { brusselsDate } from "./dates.js";

const nlWeekday = (date: Date) => brusselsDate(date, { weekday: "long" });

const shortDate = (date: Date) =>
  brusselsDate(date, { day: "numeric", month: "long" });

const label = (offset: number) =>
  offset === 0 ? "vandaag" : offset === 1 ? "morgen" : "overmorgen";

/** `Date.getDay()` counts from Sunday; the week type counts from Monday. */
const weekdayKey = (date: Date): WeekdayKey => {
  const name = brusselsDate(date, { weekday: "short" }, "en-US");

  const map: Record<string, WeekdayKey> = {
    Sun: "zo",
    Mon: "ma",
    Tue: "di",
    Wed: "wo",
    Thu: "do",
    Fri: "vr",
    Sat: "za",
  };

  return map[name] ?? "zo";
};

const range = (value: { start: number; end: number }) =>
  `${value.start}–${value.end}`;

/** One short line per counter: the days it opens and the days it closes. */
const weekLine = ({ name, hours }: Loket): string => {
  if (!hours) return `- ${name}: uren niet beschikbaar.`;

  const open = WEEKDAYS.flatMap((day) => {
    const value = hours[day];
    return value ? [`${day} ${range(value)}`] : [];
  });

  if (open.length === 0) return `- ${name}: alle dagen gesloten.`;

  const closed = WEEKDAYS.filter((day) => !hours[day]);

  return `- ${name}: ${open.join(", ")}.${
    closed.length > 0 ? ` Gesloten op ${closed.join(", ")}.` : ""
  }`;
};

const dayLine = (offset: number): string => {
  const date = new Date(Date.now() + offset * 86_400_000);
  const day = weekdayKey(date);

  const open: string[] = [];
  const closed: string[] = [];
  const unknown: string[] = [];

  for (const loket of LOKETTEN) {
    if (!loket.hours) {
      unknown.push(loket.name);
      continue;
    }

    const value = loket.hours[day];
    if (value) open.push(`${loket.name} ${range(value)}`);
    else closed.push(loket.name);
  }

  const parts = [
    open.length > 0 ? `open: ${open.join(", ")}` : "",
    closed.length > 0 ? `gesloten: ${closed.join(", ")}` : "",
    unknown.length > 0 ? `uren niet beschikbaar: ${unknown.join(", ")}` : "",
  ].filter(Boolean);

  return `- ${label(offset)}, ${nlWeekday(date)} ${shortDate(date)}: ${parts.join(". ")}.`;
};

/**
 * Build the opening-hours part of the prompt from the counter list, so the
 * model never reads a wide table or works out which weekday a date is.
 */
export const buildOpeningSection = (): string => {
  if (!LOKETTEN.some((loket) => loket.hours)) return "";

  return [
    "## Openingsuren loketten (samengevat)",
    ...LOKETTEN.map(weekLine),
    "",
    "De openingsuren van vandaag, morgen en overmorgen:",
    ...[0, 1, 2].map((offset) => dayLine(offset)),
    "",
    "Op zon- en feestdagen zijn de loketten gesloten. De uren komen van antwerpen.be (december 2026) en kunnen wijzigen.",
  ].join("\n");
};
