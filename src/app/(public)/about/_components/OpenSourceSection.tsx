"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronDown } from "lucide-react";
import { fetchWithSessionCache } from "@/lib/clientCache";
import { Section, Row, ROW_TITLE, TEXT_LINK } from "./Section";
import type { MergedPr } from "@/lib/server/openSource";

/**
 * Merged pull requests only. `/about` is built with the current list
 * (`initialItems`), and /api/open-source then refreshes it, so new merged PRs
 * appear without any edit. The list below is shown only if GitHub cannot be
 * reached; it comes from the owner's contribution log
 * (open-source-contributions.html).
 */
const FALLBACK: MergedPr[] = [
  { project: "ultimate-ai-engineering-guide", title: "Three Python examples", number: 75, url: "https://github.com/mchittineni/ultimate-ai-engineering-guide/pull/75", mergedAt: "2027-01-01T13:49:00Z" },
  { project: "guideprint", title: "Divide by zero on a 0pt wide line", number: 290, url: "https://github.com/martinfrancois/guideprint/pull/290", mergedAt: "2027-01-01T08:03:00Z" },
  { project: "guideprint", title: "--lang had no effect", number: 289, url: "https://github.com/martinfrancois/guideprint/pull/289", mergedAt: "2027-01-01T08:03:00Z" },
  { project: "guideprint", title: "TIFF conversion crash", number: 287, url: "https://github.com/martinfrancois/guideprint/pull/287", mergedAt: "2027-01-01T06:02:00Z" },
];

/** Shown until "Show all", so a growing list does not push the later sections down. */
const NEWEST = 4;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function OpenSourceSection({ initialItems }: { initialItems?: MergedPr[] }) {
  const [items, setItems] = useState<MergedPr[]>(initialItems?.length ? initialItems : FALLBACK);

  useEffect(() => {
    fetchWithSessionCache<{ items?: MergedPr[] }>("open_source_prs", "/api/open-source")
      .then((res) => {
        if (res?.items?.length) setItems(res.items);
      })
      .catch(() => {});
  }, []);

  const [expanded, setExpanded] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const toggle = () => {
    flushSync(() => setExpanded(!expanded));
    // Collapsing removes the rows above the button. If that left it off screen
    // (or under the navbar), bring the reader back to it.
    const button = buttonRef.current;
    if (expanded && button && button.getBoundingClientRect().top < 96) button.scrollIntoView({ block: "center" });
    // Sections moved without a scroll: let ProfileRail update its highlight.
    document.dispatchEvent(new Event("scroll"));
  };

  // Items arrive newest first, so limit by pull request, then group: one row
  // per repository, in the order of its newest merged PR.
  const repos = new Map<string, MergedPr[]>();
  (expanded ? items : items.slice(0, NEWEST)).forEach((item) => {
    const repo = item.url.split("/pull/")[0];
    repos.set(repo, [...(repos.get(repo) || []), item]);
  });

  return (
    <Section id="about-open-source" title="Open source" subtitle="Pull requests merged into other people's projects.">
      <div id="about-open-source-list">
        {Array.from(repos, ([repo, prs]) => (
          <Row key={repo} label={<h3 className={ROW_TITLE}>{prs[0].project}</h3>}>
            <ul className="-my-1.5">
              {prs.map((pr) => (
                <li key={pr.url}>
                  <a
                    href={pr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="-mx-2.5 flex items-start justify-between gap-4 rounded-[10px] px-2.5 py-1.5 transition-colors hover:bg-primary/10"
                  >
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium leading-6 text-foreground">{pr.title}</span>
                      <span className="block text-[13px] leading-5 text-gray-600 dark:text-gray-400">
                        Merged {formatDate(pr.mergedAt)}. AI-assisted
                      </span>
                    </span>
                    <span className="text-[15px] font-semibold leading-6 tabular-nums text-primary">
                      <span className="sr-only">Pull request </span>#{pr.number}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Row>
        ))}
      </div>
      {items.length > NEWEST && (
        <button
          ref={buttonRef}
          type="button"
          onClick={toggle}
          aria-expanded={expanded}
          aria-controls="about-open-source-list"
          className={`flex min-h-[48px] w-full items-center justify-center gap-1.5 border-t border-border text-sm ${TEXT_LINK}`}
        >
          {expanded ? "Show less" : `Show all (${items.length})`}
          <span className="sr-only"> pull requests</span>
          <ChevronDown className={`h-4 w-4 ${expanded ? "rotate-180" : ""}`} aria-hidden />
        </button>
      )}
    </Section>
  );
}
