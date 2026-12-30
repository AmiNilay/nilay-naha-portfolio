"use client";

import { memo, type HTMLAttributes } from "react";

/**
 * Server-rendered (sanitised) HTML that React leaves alone while the string is unchanged.
 * An inline `dangerouslySetInnerHTML={{ __html }}` is a new object on every render, so React
 * rewrites the DOM: code-block Copy buttons disappear, embeds reload, heading observers go stale.
 */
function HtmlContent({ html, ...props }: { html: string } & HTMLAttributes<HTMLDivElement>) {
  return <div {...props} dangerouslySetInnerHTML={{ __html: html }} />;
}

export default memo(HtmlContent);
