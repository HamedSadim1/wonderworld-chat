import { APP } from "@/lib/constants";

const timeFormatter = new Intl.DateTimeFormat(APP.locale, {
  hour: "2-digit",
  minute: "2-digit",
});

/**
 * The city data writes the week as "8–16 · 12–20". A comma reads better in a
 * sentence and in a table cell.
 */
export const formatHours = (hours: string): string =>
  hours.replaceAll(" · ", ", ");

/** A message time, or an empty string when the message has none. */
export const formatTime = (date?: Date): string =>
  date ? timeFormatter.format(date) : "";
