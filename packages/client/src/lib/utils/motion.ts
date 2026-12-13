/**
 * True when the browser can run an entrance animation and the visitor did not
 * ask for less motion.
 */
export const canAnimate = (): boolean =>
  typeof window !== "undefined" &&
  typeof IntersectionObserver !== "undefined" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
