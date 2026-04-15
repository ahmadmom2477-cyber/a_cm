import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

if ("serviceWorker" in navigator) {
  const basePath = import.meta.env.BASE_URL ?? "/";
  const swUrl = `${basePath}adblock-sw.js`.replace(/\/+/g, "/");

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(swUrl, { scope: basePath })
      .catch(() => {
        // Service worker registration failed silently — app still works
      });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
