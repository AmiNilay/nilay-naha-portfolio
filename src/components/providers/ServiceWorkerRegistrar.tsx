"use client";

import { useEffect } from "react";

/**
 * Registers the next-pwa worker. next-pwa's own `register` option only hooks the Pages Router
 * entry, so under the App Router nothing registered it. No worker is built in development.
 */
export default function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((error) => console.warn("Service worker registration failed:", error));
  }, []);
  return null;
}
