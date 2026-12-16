import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Merges Tailwind classes intelligently (handles conflicts)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Returns a CMS-provided link only if it is safe to use as an href: http(s),
 * mailto:, tel:, a site-relative path or an in-page #anchor. Anything else
 * (javascript:, data:, vbscript:, …) becomes "". React 18 still renders
 * `javascript:` hrefs, so every link that comes from CMS data goes through this.
 * A bare domain typed without a scheme ("linkedin.com/in/x") gets https://.
 */
export function safeUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (!url) return "";
  // Browsers ignore control characters and whitespace inside a scheme ("java\tscript:").
  const compact = url.replace(/[\u0000-\x20\u007f-\u009f]/g, "");
  if (/^(https?:\/\/|mailto:|tel:)/i.test(compact)) return url;
  if (/^\/(?!\/)/.test(compact) || compact.startsWith("#")) return url;
  // No scheme at all (no ":" before the first "/"), but looks like a domain.
  if (!/^[^/]*:/.test(compact) && /^[\w-]+(\.[\w-]+)+(\/|$)/.test(compact)) return `https://${url}`;
  return "";
}

// Formats dates nicely (e.g., "October 20, 2025")
export function formatDate(dateString: string | number | Date) {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}