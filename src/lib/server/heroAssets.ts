import "server-only";
import { deleteUnusedAsset } from "@/lib/server/assets";

/** Hero upload and Drive link rules, shared by the admin API and the MCP tool. */

/** A Drive share link for the résumé becomes its embeddable preview. */
export const resumeLink = (url: string | null) => {
  if (!url) return "";
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  return match ? `https://drive.google.com/file/d/${match[1]}/preview` : url;
};

/** The uploaded file takes priority on the site, so a newly set Drive link replaces it. */
export function dropReplacedUploads(update: Record<string, any>, current: any) {
  const changed = (key: "gDriveProfilePic" | "gDriveResume") => update[key] && update[key] !== current?.[key];
  if (changed("gDriveProfilePic")) update.profilePic = "";
  if (changed("gDriveResume")) update.resumeUrl = "";
}

/** Call after the save: deletes uploads the update replaced or removed. */
export async function deleteReplacedHeroAssets(update: Record<string, any>, current: any) {
  for (const key of ["profilePic", "resumeUrl"] as const) {
    const old = current?.[key];
    if (old && update[key] !== undefined && update[key] !== old) await deleteUnusedAsset(old);
  }
}
