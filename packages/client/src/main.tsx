import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/commissioner";
import "./index.css";
import App from "./App.tsx";

// The browser bar colour follows the red token, so the colour lives in one file.
const red = getComputedStyle(document.documentElement)
  .getPropertyValue("--color-red")
  .trim();

if (red) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", red);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
