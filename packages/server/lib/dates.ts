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
