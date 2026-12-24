import "server-only";

/** One public GitHub event → a line for the "Currently building" panel, or null. */
export function describeEvent(e: any): { type: string; text: string } | null {
  const repo = e.repo?.name;
  switch (e.type) {
    case "PushEvent": {
      // GitHub's public feed may omit the commits, leaving only the branch.
      const n = e.payload?.size ?? e.payload?.commits?.length ?? 0;
      const msg = e.payload?.commits?.[e.payload.commits.length - 1]?.message?.split("\n")[0];
      const branch = String(e.payload?.ref || "").replace("refs/heads/", "");
      const what = n ? `${n} commit${n === 1 ? "" : "s"} to ${repo}` : `to ${branch ? `${branch} in ` : ""}${repo}`;
      return { type: "push", text: `Pushed ${what}${msg ? ` — “${msg.slice(0, 90)}”` : ""}` };
    }
    case "PullRequestEvent":
      return { type: "pr", text: `${e.payload?.action === "closed" && e.payload?.pull_request?.merged ? "Merged" : "Opened"} a pull request in ${repo}` };
    case "CreateEvent":
      return e.payload?.ref_type === "repository"
        ? { type: "create", text: `Created repository ${repo}` }
        : { type: "create", text: `Created ${e.payload?.ref_type} ${e.payload?.ref || ""} in ${repo}`.trim() };
    case "ReleaseEvent":
      return { type: "release", text: `Released ${e.payload?.release?.tag_name || "a new version"} of ${repo}` };
    default:
      return null;
  }
}
