"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import { startsInHorizontalScroller } from "@/lib/utils";

const pages = ["/", "/projects", "/blog", "/about", "/contact"];

export default function PageNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [showGlobalHint, setShowGlobalHint] = useState(false);

  // ✅ Added 'time' to track how fast the swipe is
  const touchStart = useRef<{ x: number; y: number; time: number } | null>(null);

  const safePathname = pathname || "";
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleSlideChange = (e: Event) => {
      const customEvt = e as CustomEvent<{ slideIndex: number }>;
      if (typeof customEvt.detail?.slideIndex === "number") {
        setActiveSlide(customEvt.detail.slideIndex);
      }
    };
    window.addEventListener("portfolio-slide-change", handleSlideChange);
    return () => window.removeEventListener("portfolio-slide-change", handleSlideChange);
  }, []);

  const currentIndex = safePathname === "/" ? activeSlide : pages.indexOf(safePathname);

  // 1. Show Global Onboarding Hint
  useEffect(() => {
    if (!mounted || safePathname.startsWith("/admin") || safePathname !== "/") return;
    setShowGlobalHint(true);
    const timer = setTimeout(() => setShowGlobalHint(false), 4000);
    return () => clearTimeout(timer);
  }, [safePathname, mounted]);

  // 2. Show Edge Hints Logic (Mobile Only)
  useEffect(() => {
    if (!mounted || safePathname.startsWith("/admin")) return;
    if (window.innerWidth < 768) {
      setShowHints(true);
      const timer = setTimeout(() => setShowHints(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [safePathname, mounted]);

  // 3. Navigation Logic (Keyboard + Touch)
  useEffect(() => {
    // "/" is the home slider, which handles its own keys and swipes (HomeClient).
    // Handling them here too would also route away from the slider.
    if (!mounted || safePathname === "/" || safePathname.startsWith("/admin") || currentIndex === -1) return;

    // --- KEYBOARD ---
    const handleKeyDown = (e: KeyboardEvent) => {
      // Modified arrows belong to the browser (Alt+Left = Back).
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.closest?.('[role="dialog"]')) return;
      
      if (e.key === "ArrowRight" && currentIndex < pages.length - 1) {
        setShowGlobalHint(false);
        router.push(pages[currentIndex + 1]);
      }
      if (e.key === "ArrowLeft" && currentIndex > 0) {
        setShowGlobalHint(false);
        router.push(pages[currentIndex - 1]);
      }
    };

    // --- TOUCH ---
    const handleTouchStart = (e: TouchEvent) => {
      // A swipe on a sideways-scrolling row or code block scrolls it, not the page.
      const inDialog = e.target instanceof Element && e.target.closest('[role="dialog"]');
      const inField = e.target instanceof Element && e.target.closest("input, textarea, select");
      if (inDialog || inField || startsInHorizontalScroller(e.target)) {
        touchStart.current = null;
        return;
      }
      touchStart.current = {
        x: e.changedTouches[0].screenX,
        y: e.changedTouches[0].screenY,
        time: Date.now() // ✅ Record exact time of touch
      };
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStart.current) return;

      const touchEndX = e.changedTouches[0].screenX;
      const touchEndY = e.changedTouches[0].screenY;
      const timeDiff = Date.now() - touchStart.current.time;

      const diffX = touchStart.current.x - touchEndX;
      const diffY = touchStart.current.y - touchEndY;

      touchStart.current = null;

      // ✅ CRITICAL FIX: Ignore slow swipes (over 600ms) or sloppy taps
      if (timeDiff > 600) return;

      // ✅ CRITICAL FIX: Must be a clear horizontal swipe (>100px) and not a diagonal scroll
      if (Math.abs(diffX) > 100 && Math.abs(diffX) > Math.abs(diffY) * 2) {
        setShowGlobalHint(false);
        if (diffX > 0) {
          // Swiped LEFT (Next)
          if (currentIndex < pages.length - 1) router.push(pages[currentIndex + 1]);
        } else {
          // Swiped RIGHT (Prev)
          if (currentIndex > 0) router.push(pages[currentIndex - 1]);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [mounted, safePathname, currentIndex, router]);

  // Pages outside the five main screens have no previous or next.
  if (!mounted || safePathname.startsWith("/admin") || currentIndex === -1) return null;

  return (
    <>
      {/* GLOBAL ONBOARDING HINT */}
      <div 
        className={`fixed top-24 md:top-auto md:bottom-10 left-1/2 -translate-x-1/2 z-[100] transition-all duration-700 ease-out pointer-events-none ${
          showGlobalHint ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div className="flex items-center gap-3 px-6 py-3 bg-primary text-white rounded-full shadow-2xl border border-primary/50">
          <MoveHorizontal className="w-5 h-5 animate-pulse text-white" />
          <span className="text-sm font-bold tracking-wide text-white">Swipe or use arrow keys to navigate</span>
        </div>
      </div>

      {/* MOBILE VISUAL EDGE HINTS */}
      <div 
        className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-between px-4 transition-opacity duration-700 md:hidden ${
          showHints ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className={`transition-transform duration-500 ${showHints ? "translate-x-0" : "-translate-x-8"}`}>
          {currentIndex > 0 && (
            <div className="bg-black/40 dark:bg-white/10 backdrop-blur-md p-3 rounded-full text-white shadow-lg animate-pulse">
              <ChevronLeft size={32} />
            </div>
          )}
        </div>

        <div className={`transition-transform duration-500 ${showHints ? "translate-x-0" : "translate-x-8"}`}>
          {currentIndex < pages.length - 1 && (
            <div className="bg-black/40 dark:bg-white/10 backdrop-blur-md p-3 rounded-full text-white shadow-lg animate-pulse">
              <ChevronRight size={32} />
            </div>
          )}
        </div>
      </div>

      {/* DESKTOP DOT NAVIGATION */}
      <nav aria-label="Page navigation" className="fixed right-6 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col gap-4">
        {pages.map((path, idx) => {
          const isCurrent = idx === currentIndex;
          const pageNames = ["Home", "Projects", "Blog", "About", "Contact"];
          return (
            <button
              key={path}
              type="button"
              onClick={() => {
                if (safePathname === "/") {
                  window.dispatchEvent(
                    new CustomEvent("portfolio-navigate-slide", {
                      detail: { slideIndex: idx },
                    })
                  );
                } else {
                  router.push(path);
                }
              }}
              aria-label={`Navigate to ${pageNames[idx] || `page ${idx + 1}`}`}
              className="group p-1.5 -m-1.5 flex items-center justify-center cursor-pointer focus:outline-none"
            >
              <span
                className={`block rounded-full transition-all duration-200 active:scale-75 ${
                  isCurrent
                    ? "w-3 h-3 bg-primary scale-125 shadow-[0_0_10px] shadow-primary/60"
                    : "w-2.5 h-2.5 bg-gray-400 dark:bg-gray-600 group-hover:bg-primary/80 group-hover:scale-110"
                }`}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
}
