/** Minutes to read an article: visible words only, not HTML tags or styles. */
export function readMinutes(content: string): number {
  const text = content.replace(/<(style|script)[\s\S]*?<\/\1>/gi, " ").replace(/<\/?[a-z!][^>]*>/gi, " ");
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 200));
}
