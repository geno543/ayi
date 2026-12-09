import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App.tsx";

// Netlify's injected badge covers the tab bar on phones; take it out if it appears.
const dropBadge = () => document.querySelectorAll('iframe[id^="nl-badge"]').forEach((el) => el.remove());
new MutationObserver(dropBadge).observe(document.body, { childList: true });
dropBadge();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
