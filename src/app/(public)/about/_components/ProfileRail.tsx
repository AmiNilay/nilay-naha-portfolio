import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import MediaFrame from "@/components/ui/MediaFrame";
import type { AboutData, SectionLink } from "./types";

const BUTTON =
  "inline-flex min-h-[44px] flex-1 md:flex-none items-center justify-center gap-2 rounded-full border px-[18px] text-sm font-semibold transition active:scale-[0.97]";

/** Photo, current role, main actions and section links. Stays in view on desktop. */
export default function ProfileRail({
  data,
  rawImage,
  displayResume,
  links,
}: {
  data: AboutData;
  rawImage: string | undefined;
  displayResume: string | undefined;
  links: SectionLink[];
}) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");
  const ids = links.map((l) => l.id).join(",");

  // Highlight the section in view. Scroll events don't bubble, so capture them:
  // on Home the slide scrolls, on /about the window does.
  useEffect(() => {
    const update = (e?: Event) => {
      const target = e?.target instanceof Element ? e.target : document.scrollingElement;
      if (!target || !ref.current || !target.contains(ref.current)) return;
      const atEnd = target.scrollTop > 0 && target.scrollTop + target.clientHeight >= target.scrollHeight - 4;
      let current = "";
      for (const id of ids.split(",")) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && (atEnd || top < window.innerHeight * 0.4)) current = id;
      }
      setActive(current);
    };
    update();
    document.addEventListener("scroll", update, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", update, { capture: true });
  }, [ids]);

  const goTo = (id: string) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const current = data.experience?.find((e) => /present|current/i.test(e.duration || ""));

  return (
    <aside
      ref={ref}
      className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-4 md:sticky md:top-24 md:block md:self-start"
    >
      {rawImage && (
        <div className="relative h-24 w-24 overflow-hidden rounded-[18px] bg-muted md:h-[clamp(150px,28vh,250px)] md:w-full md:rounded-[20px]">
          <MediaFrame src={rawImage} alt="Nilay Naha" width={800} className="object-[50%_22%]" />
        </div>
      )}
      <div className={rawImage ? "min-w-0 md:mt-5" : "col-span-2 min-w-0"}>
        <p className="text-xl font-bold leading-snug tracking-tight text-foreground dark:text-foreground">Nilay Naha</p>
        {current && (
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            {[current.role, current.company].filter(Boolean).join(", ")}
          </p>
        )}
        <p className="text-sm text-gray-600 dark:text-gray-400">{data.location || "Siliguri, India"}</p>
      </div>

      <div className="col-span-2 mt-[18px] flex gap-2">
        {displayResume && (
          <a
            href={displayResume}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BUTTON} border-transparent bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground`}
          >
            <Download className="h-[18px] w-[18px]" aria-hidden /> Resume
          </a>
        )}
        <Link href="/contact" className={`${BUTTON} border-border bg-card text-foreground hover:border-primary`}>
          Message
        </Link>
      </div>

      <nav aria-label="On this page" className="mt-5 hidden border-t border-border pt-3 md:block">
        {links.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => goTo(l.id)}
            aria-current={active === l.id ? "true" : undefined}
            className={`block w-full py-1 text-left text-sm transition-colors ${
              active === l.id ? "font-semibold text-primary" : "font-medium text-gray-600 dark:text-gray-400 hover:text-foreground"
            }`}
          >
            {l.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
