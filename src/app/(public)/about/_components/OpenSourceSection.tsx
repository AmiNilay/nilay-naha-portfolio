"use client";

import { useEffect, useState } from "react";
import { fetchWithSessionCache } from "@/lib/clientCache";
import { Section, Row, ROW_TITLE } from "./Section";

interface MergedPr {
  project: string;
  title: string;
  number: number;
  url: string;
  mergedAt: string;
}

/**
 * Merged pull requests only, loaded live from /api/open-source (GitHub search,
 * refreshed hourly), so new merged PRs appear without any edit. The list below
 * is shown only if GitHub cannot be reached; it comes from the owner's
 * contribution log (open-source-contributions.html).
 */
const FALLBACK: MergedPr[] = [
  { project: "ultimate-ai-engineering-guide", title: "Three Python examples", number: 75, url: "https://github.com/mchittineni/ultimate-ai-engineering-guide/pull/75", mergedAt: "2027-01-01T13:49:00Z" },
  { project: "guideprint", title: "Divide by zero on a 0pt wide line", number: 290, url: "https://github.com/martinfrancois/guideprint/pull/290", mergedAt: "2027-01-01T08:03:00Z" },
  { project: "guideprint", title: "--lang had no effect", number: 289, url: "https://github.com/martinfrancois/guideprint/pull/289", mergedAt: "2027-01-01T08:03:00Z" },
  { project: "guideprint", title: "TIFF conversion crash", number: 287, url: "https://github.com/martinfrancois/guideprint/pull/287", mergedAt: "2027-01-01T06:02:00Z" },
];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function OpenSourceSection() {
  const [items, setItems] = useState<MergedPr[]>(FALLBACK);

  useEffect(() => {
    fetchWithSessionCache<{ items?: MergedPr[] }>("open_source_prs", "/api/open-source")
      .then((res) => {
        if (res?.items?.length) setItems(res.items);
      })
      .catch(() => {});
  }, []);

  // One row per repository, in the order of its newest merged PR.
  const repos = new Map<string, MergedPr[]>();
  items.forEach((item) => {
    const repo = item.url.split("/pull/")[0];
    repos.set(repo, [...(repos.get(repo) || []), item]);
  });

  return (
    <Section id="about-open-source" title="Open source" subtitle="Pull requests merged into other people's projects.">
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
    </Section>
  );
}
