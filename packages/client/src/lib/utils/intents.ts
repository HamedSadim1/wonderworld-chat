/**
 * The two questions that need a side panel. They match on the words a visitor
 * uses, so the answer can start before the model sees the text.
 */

/** A question that only a position can answer well. */
export const isNearestLoketQuestion = (prompt: string): boolean => {
  const text = prompt.toLowerCase();

  return (
    text.includes("loket") && /(dichtst|dichtbij|dichtste|buurt)/.test(text)
  );
};

/** A question about booking a moment at a counter. */
export const isAppointmentQuestion = (prompt: string): boolean =>
  /afspraak|afsprake|tijdslot|tijdsslot|vrije (tijd|plek|moment|slot)|wanneer kan ik terecht/i.test(
    prompt
  );
