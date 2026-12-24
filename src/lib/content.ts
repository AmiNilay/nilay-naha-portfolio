/** Minutes to read an article: visible words only, not HTML tags or styles. */
export function readMinutes(content: string): number {
  const text = content.replace(/<(style|script)[\s\S]*?<\/\1>/gi, " ").replace(/<\/?[a-z!][^>]*>/gi, " ");
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 200));
}

/** Markdown or HTML → one line of plain text, for cards and chat previews. */
export function plainText(value: unknown): string {
  return String(value ?? "")
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?[a-z!][^>]*>/gi, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/::\w+\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/^\s*\|?[\s:|-]{3,}\|?\s*$/gm, " ")
    .replace(/(\*\*|__|~~|`)/g, "")
    .replace(/\|/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** A stored date → the value a `datetime-local` input expects (the viewer's own time). */
export function toLocalInput(value: string | number | Date): string {
  const d = new Date(value);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** "https://www.github.com/me/" -> "github.com/me", for showing a link as text. */
export const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/+$/, "");
