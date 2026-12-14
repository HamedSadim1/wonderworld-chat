import { config } from "../config.js";

/**
 * Build the public URL of a Neon Function on the linked branch. The host is
 * `<branch id>-<slug>` plus the suffix that `neon deploy` writes.
 */
export const functionUrl = (slug: string): string | null => {
  const { branchId, functionHostSuffix } = config.neon;
  if (!branchId || !functionHostSuffix) return null;
  return `https://${branchId}-${slug}${functionHostSuffix}/`;
};

/** True when the app can reach a Neon Function. */
export const isFunctionHostConfigured = (): boolean =>
  functionUrl("hello") !== null;

/** Call the `hello` Neon Function, as a live check of the deployed function. */
export const callHelloFunction = async (): Promise<{
  url: string;
  status: number;
  body: string;
}> => {
  const url = functionUrl("hello");
  if (!url) throw new Error("No Neon Function host is configured");

  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  return {
    url,
    status: response.status,
    body: (await response.text()).slice(0, 200),
  };
};
