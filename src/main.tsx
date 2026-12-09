import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, MemoryRouter } from "react-router-dom";
import "./styles/tokens.css";
import "./styles/app.css";
import { AppShell } from "./app/AppShell";
import { IS_ARTIFACT } from "./app/target";
import { initPreferences } from "./app/preferences";

initPreferences();

// No artefato, só "#nome" simples passa pela URL: usa MemoryRouter.
const Router = IS_ARTIFACT ? MemoryRouter : HashRouter;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Router>
      <AppShell />
    </Router>
  </StrictMode>
);

if (import.meta.env.PROD && !IS_ARTIFACT && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  });
}
