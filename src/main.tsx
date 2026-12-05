// ============================================================================
// main.tsx — the starting point of the whole app.
//
// index.html contains one empty <div id="root"></div>.
// This file finds that div and tells React to draw <App /> inside it.
// ============================================================================

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css"; // loads Tailwind
import App from "./App.tsx";

// document.getElementById finds the empty div from index.html.
// The "!" is a promise to TypeScript: "trust me, this div really exists".
const rootElement = document.getElementById("root")!;

// StrictMode is a development-only helper. It deliberately runs some code
// twice to help you spot bugs. It does nothing in the real built site.
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
