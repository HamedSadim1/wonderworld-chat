import type { WeekdayKey, WeekHours } from "@shared";
import { APP } from "@/lib/constants";

const timeFormatter = new Intl.DateTimeFormat(APP.locale, {
  hour: "2-digit",
  minute: "2-digit",
});

/** A message time, or an empty string when the message has none. */
export const formatTime = (date?: Date): string =>
  date ? timeFormatter.format(date) : "";

const DAY_ORDER: readonly WeekdayKey[] = [
  "ma",
  "di",
  "wo",
  "do",
  "vr",
  "za",
  "zo",
];

/**
 * The week as "ma 9–15, di 12–20". Closed days stay out of the line, so a
 * counter with two open days reads short. `null` means the hours are unknown.
 */
export const formatHours = (hours: WeekHours | null): string => {
  if (!hours) return "uren niet beschikbaar";

  const open = DAY_ORDER.flatMap((day) => {
    const range = hours[day];
    return range ? [`${day} ${range.start}–${range.end}`] : [];
  });

  return open.length > 0 ? open.join(", ") : "gesloten";
};
