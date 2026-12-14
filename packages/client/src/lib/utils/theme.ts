/**
 * Copy the red from the CSS token into the theme-colour meta tag, so the
 * browser bar follows the design token and not a second hard-coded value.
 */
export const applyThemeColor = (): void => {
  const red = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-red")
    .trim();

  if (!red) return;

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", red);
};
