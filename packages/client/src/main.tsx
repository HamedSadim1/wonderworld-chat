import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/commissioner";
import "./index.css";
import App from "./App.tsx";
import { applyThemeColor } from "./lib/utils";

applyThemeColor();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
