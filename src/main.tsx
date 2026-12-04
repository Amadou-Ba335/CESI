import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

console.log(
  "%cCENTRAL%c Toutes les vérités sont archivées. Sauf celle qui nous concerne.",
  "background:#53f5c0;color:#07090b;font-weight:bold;padding:2px 6px",
  "color:#7d8f8c",
);
