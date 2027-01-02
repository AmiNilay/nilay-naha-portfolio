import type { ReactNode } from "react";

/** A titled white card of hairline-separated rows; every About section uses it. */
export function Section({ id, title, subtitle, children }: { id: string; title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="mt-14 md:mt-[72px] scroll-mt-24">
      <h2 id={`${id}-heading`} className="text-2xl font-bold tracking-tight text-foreground">
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{subtitle}</p>}
      <div className="mt-5 rounded-3xl border border-black/[0.06] bg-white px-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] dark:border-white/[0.08] dark:bg-[#12161f]/70 dark:shadow-none md:px-7">{children}</div>
    </section>
  );
}

/** Label on the left, content on the right; stacked on phones. */
export function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-1 border-b border-border py-4 last:border-b-0 md:grid-cols-[168px_minmax(0,1fr)]">
      <div className="min-w-0 break-words">{label}</div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export const ROW_TITLE = "text-base font-semibold leading-6 text-foreground";
export const ROW_TEXT = "text-[15px] leading-6 text-zinc-700 dark:text-zinc-300";
export const ROW_META = "text-sm leading-6 text-gray-600 dark:text-gray-400";
export const TEXT_LINK = "font-semibold text-primary hover:underline underline-offset-4";
