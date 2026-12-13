/**
 * The city data writes the week as "8–16 · 12–20". A comma reads better in a
 * sentence and in a table cell.
 */
export const formatHours = (hours: string): string =>
  hours.replaceAll(" · ", ", ");
