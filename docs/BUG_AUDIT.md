# Screen-by-screen bug audit

**Ref: AUDIT-20261224-01** · 24 Dec 2026

**Update (same day):** all code items below are fixed. Left for the owner: the ShortDesk role typo and the Projects cover link (both are CMS data), and the upload setup issue (needs a file move). ESLint is still installed without a config, because adding one would make the build start linting. `KIND_LABEL.education` was kept, as job match can return education. The text below is the original audit.

**How to read this**

- **[V]** = confirmed in code, build output or the browser. Everything else was found by reading code and should be confirmed while fixing.
- Public screens were loaded in headless Edge at 1366px and 375px (dark theme only). Only some screenshots were inspected by eye.
- Admin screens were not opened in a browser (no login was used). Forms, chat and clicks were not exercised.
- Paths are relative to `src/`.

## Fix first

| Table ref: TBL-20261224-02 — Screen | Problem | Where | Fix |
| :--- | :--- | :--- | :--- |
| Admin → Home, About, Blog editor | [V for Home] Saving after a failed load wipes content. Home also deletes the photo and résumé files. | `app/(admin)/admin/home/page.tsx:128-177,275-278`, `about/page.tsx:75-101`, `blog/[id]/page.tsx:62-88` | Check `res.ok`; disable Save until loaded |
| All public screens | [V] Faded colour classes (`bg-primary/10`, `dark:bg-card/70`) produce no CSS | `tailwind.config.js` colours | Define RGB channel variables with `<alpha-value>` |
| About | [V] "Copy Email" copies a different address from Contact | `app/(public)/about/AboutClient.tsx:160` | Use Hero `socialEmail`; owner to confirm which address is right |
| Projects | [V] PyPlay cover returns 404 (a Drive fallback exists but the dead upload URL wins) | CMS data | Clear or re-upload the cover in Admin → Projects |
| Blog editor | [V] Meta title, description and canonical URL are never saved | `blog/[id]/page.tsx:478-503` | Add to model and API, or remove the panel |

## Admin screens

- Blog editor: "Scheduled" never publishes and reopens as Draft (`blog/[id]/page.tsx:159,532`).
- Blog editor: the cover remove button does not remove the cover; it is also hover-only on touch (`blog/[id]/page.tsx:591,163`).
- Home: GIF and video avatars go through the image cropper and break (`home/page.tsx:179-206`).
- Home: a Drive-only photo preview disappears after save (`home/page.tsx:303-306`).
- Home: cleared fields come back as defaults (`data.x || prev.x`, `home/page.tsx:146-162`).
- About: a college photo upload reverts text typed while it runs (`about/page.tsx:159-195`).
- Project editor: "Crop / Reframe" fails on a saved image (no `crossOrigin`, `projects/[id]/page.tsx:21-39`).
- Project editor: no App Link input, although the public page shows it.
- Both editors: publish date is shown in UTC in a local-time input.
- Projects list: Archived shows as "Draft"; a rejected star toggle looks saved.
- Dashboard: "Published Posts" counts drafts (`dashboard/page.tsx:53,64,190`).
- Chatbot rules: failed saves and deletes are silent; invalid links are dropped silently; hint shows literal `$\le 2$`.
- Push alerts: external URLs are silently replaced with `/`.
- Login: a lockout shows "Invalid email or password". Blog editor hides the server's error reason.
- Header says "Admin Studio" on Insights and Security.

## Public screens

- Blog: "Retry Connection" never clears the error (`BlogClient.tsx:61-82`).
- Blog: the admin "Featured" star has no effect; newest post is always featured.
- 404: "Search Site" does nothing (event sent to `document`, listener on `window`).
- Navbar: the "Get Notified" toast is trapped inside the navbar pill.
- Blog post: author photo breaks for Drive share links; no table of contents or related project below 1024px; cancelling Share still says "Copied".
- [V] Tab titles read "… | Nilay Naha | Nilay Naha" on project, blog post and API docs pages.
- [V] Project page, mobile: "Back to All Projects" sits under the navbar.
- [V] Home, mobile: the "Swipe or use arrow keys" pill covers the stats and slide dots.
- Project page, mobile: the sidebar becomes a clipped inner scroll box.
- Contact slide on short desktops: content can be clipped.
- Projects and blog cards show raw Markdown.
- Projects and About: a failed fetch looks like empty data.
- Project, post, match and 404 pages flash a "next" arrow that does nothing.
- Contact: LinkedIn and GitHub text is hardcoded; "Email copied" pill uses a class that does not exist (`top-18`).
- [V] ShortDesk role is spelled "Full Stack Devloper" (CMS data).

## Chatbot, search and job match

- Job match counts ordinary words ("go", "rest", "express", "swift") as skills (`lib/server/jobMatch.ts:82-85`).
- "Does he know C / Java / Go?" claims unrelated projects (substring match, `chatEngine.ts:596`).
- "Does he know node / ReactJS?" denies listed skills.
- "How can I use this site?" answers that "this site" is not on the portfolio.
- The suggested question "What has he written about?" gets "no information".
- Availability questions answer with job history.
- "Great projects! What is his CGPA?" replies only "You're welcome!".
- "more", "that" or "it" in a new question repeats the previous project.
- Some testimonial and company data produces odd text ("undefined"; "the" matching a company).
- Command palette (Ctrl+K): projects are not searchable; arrows and Enter do nothing; its theme toggle bypasses `next-themes`; Smart search can switch itself back on.
- Phones: chat link chips navigate behind the full-screen chat.
- "New chat" can receive the previous answer; closing during voice input can still send it.
- Project answers can show raw Markdown.
- API docs: one failed Swagger load spins forever on return.

## Dead code

- [V] About 50 unused imports and variables (`npx tsc --noEmit --noUnusedLocals --noUnusedParameters`), including `router` in three components and `firstName`/`kb` in `chatEngine.ts`.
- [V] `mongodb` is a direct dependency that no source file imports (`knip`).
- [V] `eslint` and `eslint-config-next` are installed but there is no ESLint config.
- [V] `GhostCursor` is exported twice (named and default).
- Chatbot emotion timers and listeners have no visible effect since the mascot became a static image; 5 quick clicks swallow a click.
- `.snap-container`, `.snap-section`, `shadow-cta`, `shadow-cta-dark`, `MetricTiles` `limit` prop, `contactInfo.timezone`, `KIND_LABEL.education`.
- No in-app caller for `/api/blog/[id]` or `/api/auth/check`. External clients may use them, so confirm before deleting.
- `CODEBASE_MAP.md` still lists deleted files.
- **Not dead:** `public/push-sw.js` (flagged by `knip`, but registered at runtime) and the root `uploads/` folder (see below).

## Setup issue

[V] Your local `.env.local` sets `GITHUB_REPO=nilay-naha-portfolio`, so uploads are committed into the code repository instead of `my-portfolio-assets`. Live content points at files in `uploads/` there, so **do not delete that folder**. To move: copy the files to the assets repo, update the stored URLs, then change the setting locally and on the host. The host's setting was not checked.
