"use client";

import { useEffect, useRef } from "react";

const MESSAGE = "You have unsaved changes. Leave without saving?";

/**
 * Warns before unsaved editor changes are lost (reload, closing the tab, clicking a link).
 * `snapshot` is a string of everything Save would send. Until the first click or key press it is
 * taken as the saved state, so loading and default values never count as changes.
 * Call the returned function after a successful save.
 */
export function useUnsavedGuard(snapshot: string, ready: boolean) {
  const saved = useRef(snapshot);
  const latest = useRef(snapshot);
  const touched = useRef(false);
  latest.current = snapshot;
  if (!touched.current) saved.current = snapshot;

  useEffect(() => {
    if (!ready) return;
    const dirty = () => latest.current !== saved.current;
    const touch = () => { touched.current = true; };
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty()) return;
      e.preventDefault();
      e.returnValue = "";
    };
    // Capture phase: runs before the Next.js <Link> handler, so the move can still be cancelled.
    const linkClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || !dirty()) return;
      const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!link || link.getAttribute("target") === "_blank" || link.getAttribute("href")!.startsWith("#")) return;
      if (!window.confirm(MESSAGE)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const inputs = ["pointerdown", "keydown", "paste", "drop"] as const;
    inputs.forEach((type) => window.addEventListener(type, touch, true));
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", linkClick, true);
    return () => {
      inputs.forEach((type) => window.removeEventListener(type, touch, true));
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", linkClick, true);
    };
  }, [ready]);

  return () => { saved.current = latest.current; };
}
