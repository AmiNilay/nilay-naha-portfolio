/** Vercel rejects request bodies over 4.5 MB with an unhelpful error, so check before sending. */
export const tooLargeMessage = (file: File) =>
  file.size > 4.4 * 1024 * 1024 ? `"${file.name}" is over 4.4 MB. Use a smaller file or a Google Drive link.` : null;
