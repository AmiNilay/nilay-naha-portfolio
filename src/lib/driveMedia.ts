/**
 * Google Drive media helpers. Drive share links ("/file/d/<id>/view",
 * "open?id=", "thumbnail?id=", "uc?id=") become URLs that actually render:
 * lh3.googleusercontent.com for images/GIFs, the /preview embed for video.
 * Never use the deprecated `uc?export=view`.
 */

type MediaKind = "image" | "gif" | "video" | "youtube" | "unknown";

const isDrive = (url: string) => /(?:drive|docs)\.google\.com|googleusercontent\.com/.test(url);

export function extractDriveId(url?: string | null): string | null {
  if (!url || !isDrive(url)) return null;
  const m =
    url.match(/\/file\/d\/([-\w]{20,})/) ||
    url.match(/[?&]id=([-\w]{20,})/) ||
    url.match(/googleusercontent\.com\/d\/([-\w]{20,})/) ||
    url.match(/([-\w]{25,})/);
  return m ? m[1] : null;
}

export function driveImageUrl(url?: string | null, width = 2000): string {
  const value = url?.trim() || "";
  const id = extractDriveId(value);
  return id ? `https://lh3.googleusercontent.com/d/${id}=w${width}` : value;
}

/**
 * A project's display image: the uploaded `image` wins; otherwise the Drive
 * link becomes a 1600px thumbnail. Iframe embed HTML is returned unchanged
 * (render it with `SafeEmbed`).
 */
export function projectImageUrl(image?: string, gDriveImage?: string): string {
  if (image && image.trim()) return image.trim();
  if (!gDriveImage || !gDriveImage.trim()) return "";
  if (gDriveImage.includes("<iframe")) return gDriveImage;
  return driveImageUrl(gDriveImage, 1600);
}

/**
 * Props for a project cover `<img>`: if the uploaded file is gone, show the Drive
 * link instead. The ref covers images that failed before React attached.
 */
export function coverFallback(gDriveImage?: string) {
  const swap = (img: HTMLImageElement) => {
    const url = gDriveImage && !gDriveImage.includes("<iframe") ? driveImageUrl(gDriveImage, 1600) : "";
    if (url && img.src !== url) img.src = url;
  };
  return {
    ref: (img: HTMLImageElement | null) => {
      if (img && img.complete && !img.naturalWidth) swap(img);
    },
    onError: (e: { currentTarget: HTMLImageElement }) => swap(e.currentTarget),
  };
}

/** No size suffix, so animated GIFs keep animating. */
export function driveGifUrl(url?: string | null): string {
  const value = url?.trim() || "";
  const id = extractDriveId(value);
  return id ? `https://lh3.googleusercontent.com/d/${id}` : value;
}

export function drivePreviewUrl(url?: string | null): string {
  const value = url?.trim() || "";
  const id = extractDriveId(value);
  return id ? `https://drive.google.com/file/d/${id}/preview` : value;
}

/**
 * Iframe sources allowed for embedded media in CMS content. Shared by the
 * server-side content sanitizer (markdownProcessor) and the client components
 * that render legacy `<iframe>` embed strings, so both enforce one allow-list.
 */
export const EMBED_IFRAME_HOSTS =
  /^https:\/\/(drive\.google\.com\/file\/d\/[-\w]+\/preview|docs\.google\.com\/|www\.youtube(-nocookie)?\.com\/embed\/|youtube(-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/|codepen\.io\/|codesandbox\.io\/embed\/|stackblitz\.com\/)/i;

const isAllowedIframeSrc = (src?: string | null): boolean => !!src && EMBED_IFRAME_HOSTS.test(src.trim());

/**
 * Older CMS values may hold a pasted `<iframe …>` embed string. It must never
 * be injected as HTML (anything else in the string would run). Returns the
 * first iframe's src only if it is allow-listed (Drive links normalised to
 * /preview), otherwise "".
 */
export function iframeSrcFromHtml(html?: string | null): string {
  const m = (html || "").match(/<iframe\b[^>]*?\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  let src = (m?.[1] ?? m?.[2] ?? m?.[3] ?? "").replace(/&amp;/g, "&").trim();
  if (extractDriveId(src)) src = drivePreviewUrl(src);
  return isAllowedIframeSrc(src) ? src : "";
}

/**
 * Normalises a pasted `<iframe …>` embed for storage: a bare
 * `<iframe src="…"></iframe>` with an allow-listed src, or "" if none.
 */
export function canonicalIframe(html?: string | null): string {
  const src = iframeSrcFromHtml(html);
  return src ? `<iframe src="${src.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"></iframe>` : "";
}

/**
 * Best guess from the URL alone. Drive links carry no extension, so callers
 * can force a kind with a `#gif` / `#video` hint on the URL.
 */
export function mediaKindFromUrl(url?: string | null): MediaKind {
  const value = (url || "").trim().toLowerCase();
  if (!value) return "unknown";
  if (/youtube\.com|youtu\.be/.test(value)) return "youtube";
  if (/#video\b|\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/.test(value)) return "video";
  if (/#gif\b|\.gif(\?|#|$)/.test(value)) return "gif";
  if (/\.(png|jpe?g|webp|avif|svg)(\?|#|$)/.test(value) || isDrive(value) || /^https?:\/\//.test(value)) return "image";
  return "unknown";
}
