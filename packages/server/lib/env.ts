import { z } from "zod";

/** Trim a trailing slash, so every base URL in the config ends the same way. */
export const normalizeBaseUrl = (url: string): string => url.replace(/\/$/, "");

/**
 * Read a number from an environment string. An empty value counts as unset,
 * so the schema default applies.
 */
export const preprocessNumber = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((value) => {
    if (value === undefined || value === "") return undefined;

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }, schema);
