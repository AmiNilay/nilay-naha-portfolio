"use client";

import { useState, useEffect } from "react";

/** Adds heading ids (for the table of contents) and copy buttons on code blocks to the rendered article. */
export function useContentEnhancements(processedHTML: string) {
  const [contentReady, setContentReady] = useState(false);

  // Heading slug injection for TableOfContents
  useEffect(() => {
    if (!processedHTML) return;
    const timer = setTimeout(() => {
      const container = document.querySelector(".project-content");
      if (!container) return;
      const headings = container.querySelectorAll("h2, h3, h4");
      headings.forEach((el, i) => {
        if (!el.id) {
          const headingSlug = (el.textContent || `section-${i}`)
            .toLowerCase()
            .replace(/[^\w\s-]/g, "")
            .replace(/\s+/g, "-");
          el.id = headingSlug;
        }
      });
      setContentReady(true);
    }, 150);
    return () => clearTimeout(timer);
  }, [processedHTML]);

  // Enhance code blocks with macOS Terminal headers & one-click copy buttons
  useEffect(() => {
    if (!processedHTML) return;

    const preElements = document.querySelectorAll(".project-content pre");
    preElements.forEach((preNode) => {
      const pre = preNode as HTMLElement;

      if (pre.querySelector(".mac-code-header")) return;

      pre.style.position = "relative";
      pre.classList.add("group", "pt-10", "rounded-2xl", "overflow-hidden");

      // macOS Window Header
      const headerBar = document.createElement("div");
      headerBar.className =
        "mac-code-header absolute top-0 left-0 right-0 h-9 px-4 bg-zinc-900/90 dark:bg-zinc-950/90 border-b border-zinc-800 flex items-center justify-between select-none z-10";

      // Traffic Light Dots
      const dotsContainer = document.createElement("div");
      dotsContainer.className = "flex items-center gap-1.5 pointer-events-none";

      const redDot = document.createElement("div");
      redDot.className = "w-2.5 h-2.5 rounded-full bg-rose-500/80";
      const yellowDot = document.createElement("div");
      yellowDot.className = "w-2.5 h-2.5 rounded-full bg-amber-500/80";
      const greenDot = document.createElement("div");
      greenDot.className = "w-2.5 h-2.5 rounded-full bg-emerald-500/80";

      dotsContainer.appendChild(redDot);
      dotsContainer.appendChild(yellowDot);
      dotsContainer.appendChild(greenDot);

      // Terminal label
      const terminalLabel = document.createElement("span");
      terminalLabel.className = "text-[11px] font-mono text-zinc-400 font-medium";
      const codeElement = pre.querySelector("code");
      const langClass = codeElement?.className.match(/language-(\w+)/);
      terminalLabel.textContent = langClass ? langClass[1] : "bash";

      // Copy Action Button
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className =
        "px-2 py-0.5 rounded-md text-[11px] font-medium text-zinc-400 hover:text-white bg-zinc-800/80 hover:bg-zinc-700 transition-colors pointer-events-auto cursor-pointer";
      copyBtn.textContent = "Copy";

      copyBtn.onclick = (e) => {
        e.stopPropagation();
        const codeText = pre.querySelector("code")?.innerText || pre.innerText;
        navigator.clipboard.writeText(codeText).then(() => {
          copyBtn.textContent = "Copied!";
          copyBtn.classList.add("text-emerald-400");
          setTimeout(() => {
            copyBtn.textContent = "Copy";
            copyBtn.classList.remove("text-emerald-400");
          }, 2000);
        });
      };

      headerBar.appendChild(dotsContainer);
      headerBar.appendChild(terminalLabel);
      headerBar.appendChild(copyBtn);

      pre.insertBefore(headerBar, pre.firstChild);
    });
  }, [processedHTML]);

  return contentReady;
}
