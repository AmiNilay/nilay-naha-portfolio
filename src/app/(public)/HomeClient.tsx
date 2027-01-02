"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import Hero from "@/components/sections/Hero";
import { primeCache } from "@/lib/clientCache";
import { startsInHorizontalScroller } from "@/lib/utils";
import ProjectsPage from "./projects/ProjectsClient";
import BlogPage from "./blog/BlogClient";
import AboutPage from "./about/AboutClient";
import ContactPage from "./contact/ContactClient";
import type { MergedPr } from "@/lib/server/openSource";

// Apple-spec: critically damped, no bounce
const SLIDE_SPRING = { type: "spring", bounce: 0, duration: 0.45 } as const;

// URL hash per slide, so a reload (or shared link) reopens the same section.
const SLIDE_HASHES = ["", "projects", "blog", "about", "contact"];
const SCROLL_KEY = "home_slide_scroll";

export default function HomeClient({
  initialHero = null,
  initialPrs,
}: {
  initialHero?: Record<string, any> | null;
  initialPrs?: MergedPr[];
}) {
  // Runs during the first render, before any child effects, so About/Contact
  // slides reading "hero_data" hit the cache instead of the network.
  useState(() => primeCache("hero_data", initialHero));
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);
  const shouldReduce = useReducedMotion();

  const touchStart = useRef<{ x: number; y: number; t: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const restored = useRef(false);
  const pendingSlide = useRef<number | null>(null); // slide being restored from the hash
  const totalSlides = 5;

  // ── Restore the slide from the URL hash after a reload ───────────────────
  useEffect(() => {
    const idx = SLIDE_HASHES.indexOf(window.location.hash.replace("#", ""));
    if (idx > 0) {
      pendingSlide.current = idx;
      setCurrentSlide(idx);
    } else restored.current = true;
  }, []);

  // ── Keep the hash in sync, and restore the saved scroll once per load ────
  useEffect(() => {
    // Wait for the restored slide: on the first pass the slide is still 0, which
    // would erase the hash and skip the scroll restore.
    if (pendingSlide.current !== null) {
      if (currentSlide !== pendingSlide.current) return;
      pendingSlide.current = null;
    }
    const hash = SLIDE_HASHES[currentSlide];
    window.history.replaceState(window.history.state, "", hash ? `#${hash}` : window.location.pathname + window.location.search);
    if (restored.current) return;
    restored.current = true;
    try {
      const saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || "null");
      if (saved?.slide !== currentSlide) return;
      // Slide content loads async; retry until it is tall enough to scroll.
      let tries = 0;
      const apply = () => {
        const el = scrollRef.current;
        // The outgoing slide stays mounted during the transition; wait for the new one.
        if (!el || el.dataset.slide !== String(currentSlide)) {
          if (++tries < 20) setTimeout(apply, 100);
          return;
        }
        el.scrollTop = saved.top;
        if (el.scrollTop < saved.top - 2 && ++tries < 20) setTimeout(apply, 100);
      };
      setTimeout(apply, 50);
    } catch {}
  }, [currentSlide]);

  const saveScroll = () => {
    try {
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ slide: currentSlide, top: scrollRef.current?.scrollTop || 0 }));
    } catch {}
  };

  const paginate = (newDirection: number) => {
    if (currentSlide === 0 && newDirection === -1) return;
    if (currentSlide === totalSlides - 1 && newDirection === 1) return;
    setDirection(newDirection);
    setCurrentSlide((prev) => prev + newDirection);
  };

  // ── Keyboard navigation ──────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Modified arrows belong to the browser (Alt+Left = Back).
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.target as HTMLElement).closest?.('[role="dialog"]')) return;
      if (e.key === "ArrowRight") paginate(1);
      if (e.key === "ArrowLeft") paginate(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentSlide]);

  // ── Broadcast current slide changes so Navbar and indicators stay perfectly synced ──
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("portfolio-slide-change", {
        detail: { slideIndex: currentSlide },
      })
    );
  }, [currentSlide]);

  // ── Custom event navigation from Navbar or PageNavigation ────────────────
  useEffect(() => {
    const handleCustomNav = (e: Event) => {
      const customEvt = e as CustomEvent<{ slideIndex: number }>;
      const targetIdx = customEvt.detail?.slideIndex;
      if (typeof targetIdx === "number" && targetIdx >= 0 && targetIdx < totalSlides) {
        if (targetIdx !== currentSlide) {
          setDirection(targetIdx > currentSlide ? 1 : -1);
          setCurrentSlide(targetIdx);
        }
      }
    };
    window.addEventListener("portfolio-navigate-slide", handleCustomNav);
    return () => window.removeEventListener("portfolio-navigate-slide", handleCustomNav);
  }, [currentSlide, totalSlides]);

  // ── Touch navigation — with ghost-swipe thresholds from AGENTS.md ───────
  const handleTouchStart = (e: React.TouchEvent) => {
    // A swipe on a sideways-scrolling row or code block scrolls it, not the slide.
    // Nor does a drag that selects text in a form field.
    const inField = e.target instanceof Element && e.target.closest("input, textarea, select");
    if (inField || startsInHorizontalScroller(e.target)) {
      touchStart.current = null;
      return;
    }
    touchStart.current = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
      t: Date.now(),
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = touchStart.current.x - e.changedTouches[0].clientX;
    const dy = touchStart.current.y - e.changedTouches[0].clientY;
    const dt = Date.now() - touchStart.current.t;
    touchStart.current = null;

    // Respect AGENTS.md invariants: |Δx| > 100px, duration < 600ms, |Δx| > 2|Δy|
    if (Math.abs(dx) < 100) return;
    if (dt > 600) return;
    if (Math.abs(dx) <= 2 * Math.abs(dy)) return;

    paginate(dx > 0 ? 1 : -1);
  };

  // Slide motion props
  const transition = shouldReduce
    ? { duration: 0 }
    : SLIDE_SPRING;

  return (
    <main
      className="h-screen w-full overflow-hidden bg-[#FAFAFA] dark:bg-[#0B0F14] text-foreground relative"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <AnimatePresence initial={false} custom={direction} mode="wait">
        <motion.div
          key={currentSlide}
          custom={direction}
          initial={shouldReduce ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? "16%" : "-16%" }}
          animate={{ opacity: 1, x: 0 }}
          exit={shouldReduce ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? "-16%" : "16%" }}
          transition={transition}
          className="absolute inset-0 w-full h-full"
          style={{ willChange: "transform, opacity" }}
        >
          {/* Each slide fills the full screen; individual pages handle their own scroll */}
          <div ref={scrollRef} data-slide={currentSlide} onScroll={saveScroll} className="w-full h-full overflow-y-auto">
            {currentSlide === 0 && <Hero initialData={initialHero} />}
            {currentSlide === 1 && <ProjectsPage />}
            {currentSlide === 2 && <BlogPage />}
            {currentSlide === 3 && <AboutPage initialPrs={initialPrs} />}
            {currentSlide === 4 && <ContactPage />}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ── Apple-style progress bar ── bottom edge, primary color glow ── */}
      <div
        className="absolute bottom-0 left-0 h-[2px] bg-[#0F766E] dark:bg-[#F59E0B]
          transition-[width] duration-500 ease-out z-50
          shadow-[0_0_8px_rgba(15,118,110,0.6)] dark:shadow-[0_0_8px_rgba(245,158,11,0.6)]"
        style={{ width: `${((currentSlide + 1) / totalSlides) * 100}%` }}
      />

      {/* ── Slide dots navigation (mobile-only) ── */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-50 md:hidden">
        {Array.from({ length: totalSlides }).map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setDirection(i > currentSlide ? 1 : -1);
              setCurrentSlide(i);
            }}
            aria-label={`Go to slide ${i + 1}`}
            className={`rounded-full transition-all duration-300 ease-out
              ${i === currentSlide
                ? "w-5 h-2 bg-[#0F766E] dark:bg-[#F59E0B]"
                : "w-2 h-2 bg-[#D1D5DB] dark:bg-[#374151] hover:bg-[#9CA3AF] dark:hover:bg-[#6B7280]"
              }`}
          />
        ))}
      </div>
    </main>
  );
}