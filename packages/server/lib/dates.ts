import type { WeekdayKey } from "../../shared/index.js";

const TIME_ZONE = "Europe/Brussels";

/**
 * Format a date in the Brussels time zone. Every date in the app uses this
 * zone, so the time zone lives here and not in each caller.
 */
export const brusselsDate = (
  date: Date,
  options: Intl.DateTimeFormatOptions,
  locale = "nl-BE"
): string =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: TIME_ZONE }).format(
    date
  );

/** A day relative to today, written out: "zondag 13 december 2026". */
export const formatDayOffset = (offsetDays: number): string =>
  brusselsDate(new Date(Date.now() + offsetDays * 86_400_000), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** The weekday of a date in a sentence: "maandag". */
export const nlWeekday = (date: Date): string =>
  brusselsDate(date, { weekday: "long" });

/** A day and month, for a sentence: "15 december". */
export const shortDate = (date: Date): string =>
  brusselsDate(date, { day: "numeric", month: "long" });

/**
 * The key of a date in the week type. `Date.getDay()` counts from Sunday, the
 * week type from Monday.
 */
export const weekdayKey = (date: Date): WeekdayKey => {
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
