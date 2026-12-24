# 🗺️ Codebase Map & Logic Reference Guide

> **Last updated:** 2026-12-24 IST — see [Change Log](#change-log).
>
> **Purpose:** This document is the definitive technical directory and logic manual for the **Nilay Naha Portfolio & CMS** application. It serves as an exhaustive reference for both human engineers and AI coding agents to immediately understand every directory, file, data model, API endpoint, and architectural sub-system without having to scan the entire codebase.

---

## 📑 Table of Contents
1. [System Architecture Overview](#system-architecture-overview)
2. [High-Level Directory Topology](#high-level-directory-topology)
3. [Core Subsystem Architectures](#core-subsystem-architectures)
   - [Authentication & Edge Middleware](#1-authentication--edge-middleware)
   - [Database Connection & DNS Workaround](#2-database-connection--dns-workaround)
   - [Hybrid Asset Pipeline (GitHub API + Google Drive)](#3-hybrid-asset-pipeline-github-api--google-drive)
   - [AI Chatbot Engine (Fuzzy Matching & Resume Triggers)](#4-ai-chatbot-engine-fuzzy-matching--resume-triggers)
   - [App-Like Page Navigation & Touch Thresholding](#5-app-like-page-navigation--touch-thresholding)
   - [Web Push Notification Lifecycle](#6-web-push-notification-lifecycle)
   - [Content Protection & Anti-Theft Guard](#7-content-protection--anti-theft-guard)
   - [Markdown, KaTeX & Syntax Highlighting Engine](#8-markdown-katex--syntax-highlighting-engine)
4. [Exhaustive File-by-File Dictionary](#exhaustive-file-by-file-dictionary)
   - [Root Configuration Files](#root-configuration-files)
   - [Public Static Assets (`public/`)](#public-static-assets-public)
   - [Application Entrypoints & Layouts (`src/app/`)](#application-entrypoints--layouts-srcapp)
   - [Admin CMS Suite (`src/app/(admin)/`)](#admin-cms-suite-srcappadmin)
   - [Public Facing Pages (`src/app/(public)/`)](#public-facing-pages-srcapppublic)
   - [Backend REST API Route Handlers (`src/app/api/`)](#backend-rest-api-route-handlers-srcappapi)
   - [UI & Layout Component Library (`src/components/`)](#ui--layout-component-library-srccomponents)
   - [Core Utilities & Libraries (`src/lib/`)](#core-utilities--libraries-srclib)
   - [Data Models (`src/models/` & `src/lib/models/`)](#data-models-srcmodels--srclibmodels)
5. [Technical Pitfalls & Agent Gotchas](#technical-pitfalls--agent-gotchas)
6. [Change Log](#change-log)

---

## System Architecture Overview

The project is built on **Next.js 14 App Router** (Full-Stack Monolith) written in **TypeScript**, styled with **Tailwind CSS**, animated via **Framer Motion**, and backed by **MongoDB Atlas (Mongoose)**.

```
                    ┌──────────────────────────────────────────┐
                    │               Client Browser             │
                    │   (PWA, Touch Gestures, Anti-Theft Guard)│
                    └─────────────────────┬────────────────────┘
                                          │ HTTP / Cookie
                                          ▼
                    ┌──────────────────────────────────────────┐
                    │       Next.js 14 Edge Middleware         │
                    │       (Admin Auth & API Protection)      │
                    └──────────────┬───────────────────┬───────┘
                                   │                   │
                  ┌────────────────┴──────┐   ┌────────┴─────────────┐
                  ▼                       ▼   ▼                      ▼
        ┌──────────────────┐    ┌─────────────────┐    ┌──────────────────┐
        │  (public) Pages  │    │  (admin) CMS    │    │  /api/ Handlers  │
        │  Home / Blog /   │    │  Admin Suite &  │    │  CRUD, Auth,     │
        │  About / Contact │    │  Visual Editors │    │  Push, Upload    │
        └──────────────────┘    └─────────────────┘    └─────────┬────────┘
                                                                 │
                                          ┌──────────────────────┼──────────────────────┐
                                          ▼                      ▼                      ▼
                                ┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
                                │  MongoDB Atlas   │   │  GitHub REST API │   │ Google Drive CDN │
                                │  (Persistent DB) │   │  (Free CDN/Files)│   │  (Failover View) │
                                └──────────────────┘   └──────────────────┘   └──────────────────┘
```

---

## High-Level Directory Topology

```
my-portfolio/
├── .env.local                   # Environment secrets (MongoDB, GitHub, VAPID, Admin)
├── index.js                     # Root PWA Service Worker (Web Push & Notification clicks)
├── next.config.js               # Next.js configuration wrapped with next-pwa and remote image hosts
├── package.json                 # Dependency manifests and scripts
├── tailwind.config.js           # Tailwind CSS theme, font family, and animation extensions
├── tsconfig.json                # TypeScript compiler config with `@/*` path mapping
├── docs/                        # Human docs: RULES, PROJECT_DOCUMENTATION, STANDOUT_FEATURES, AI_CONTENT_PROMPT
├── public/                      # Static icons, manifest.json, PWA service workers
└── src/
    ├── middleware.ts            # Edge router protecting `/admin/*` and mutation API routes
    ├── app/                     # App Router core: layouts, global styles, sitemaps, robots
    │   ├── (admin)/             # Route group: Protected Admin CMS dashboard & managers
    │   ├── (public)/            # Route group: Public portfolio pages & slide layout
    │   └── api/                 # REST Route Handlers for Auth, CRUD, Push, and Views
    ├── components/              # Modular UI components
    │   ├── admin/               # CMS forms, sidebars, headers, and live preview editors
    │   ├── analytics/           # PageFlowTracker (visitor journey beacon)
    │   ├── blog/                # Reading progress, TOC, search & category controls
    │   ├── chatbot/             # Chatbot widget, mascot, message renderer, sounds
    │   ├── effects/             # CursorTrail, GhostCursor (decorative pointer effects)
    │   ├── features/            # CommandPalette, ContentProtection, PushNotificationButton, SkillKeyboard
    │   ├── layout/              # Navbar, PageNavigation gestures
    │   ├── projects/            # ProjectCaseStudy, ProjectDemo
    │   ├── providers/           # ThemeProvider wrapper
    │   ├── sections/            # Hero, FeaturedProjects, Skills, ContactCTA
    │   └── ui/                  # Primitives: Toast, MediaFrame, ScrollRow, CompanyLogo
    ├── hooks/                   # Client React hooks (useIdleReady)
    ├── lib/                     # Shared helpers safe on client/Edge: adminAuth, rateLimit, driveMedia, utils, caches
    │   └── server/              # `server-only` modules: connectToDB, githubUpload, markdownProcessor, chat/job engines, MCP, audit, visibility, OpenAPI
    └── models/                  # Active Mongoose schemas (About, Post, Project, Hero, etc.)
```

---

## Core Subsystem Architectures

### 1. Authentication & Edge Middleware
* **Location:** [`src/middleware.ts`](file:///e:/my-portfolio/src/middleware.ts), [`src/app/api/auth/login/route.ts`](file:///e:/my-portfolio/src/app/api/auth/login/route.ts)
* **Logic:**
  1. Incoming requests to `/admin/*` (except `/admin/login`) require the `admin_token` cookie to match `ADMIN_SECRET`. Non-matching requests are redirected to `/admin/login`.
  2. All state-mutating requests (`POST`, `PUT`, `DELETE`) hitting `/api/*` are blocked unless:
     - They match the explicit whitelist: `['/api/contact', '/api/auth/login', '/api/auth/logout', '/api/push/subscribe', '/api/views', '/api/analytics/track', '/api/chat']`
     - OR the client provides a valid `admin_token` cookie matching `ADMIN_SECRET`.
  3. Login sets an `httpOnly`, `sameSite: "lax"`, 7-day cookie named `admin_token`.

### 2. Database Connection & DNS Workaround
* **Location:** [`src/lib/server/connectToDB.ts`](file:///e:/my-portfolio/src/lib/server/connectToDB.ts)
* **Logic:**
  - Standard Node.js DNS lookups frequently fail on Windows or custom networks for MongoDB SRV records (`_mongodb._tcp...`).
  - `connectToDB.ts` explicitly overrides DNS servers to Google (`8.8.8.8`, `8.8.4.4`) and Cloudflare (`1.1.1.1`) before connecting.
  - Maintains a global cached singleton `global.mongoose` to prevent connection leaks across Next.js Hot Module Replacement (HMR) turns.
  - **Notice:** Always import from `@/lib/server/connectToDB`. Do **not** use the deprecated `@/lib/db.ts`.

### 3. Dedicated Asset Pipeline (GitHub API + Google Drive)
* **Location:** [`src/lib/server/githubUpload.ts`](file:///e:/my-portfolio/src/lib/server/githubUpload.ts), [`next.config.js`](file:///e:/my-portfolio/next.config.js)
* **Logic:**
  - **Dedicated Storage Repository:** Binary assets (images, resumes) are committed directly to the dedicated asset repository [`AmiNilay/my-portfolio-assets`](https://github.com/AmiNilay/my-portfolio-assets) under `uploads/` via the GitHub Contents API (`PUT /repos/AmiNilay/my-portfolio-assets/contents/{path}`). This completely decouples media assets from the portfolio codebase so deploying code never overwrites or deletes uploaded images.
  - **Permanent CDN Delivery:** The returned `raw.githubusercontent.com/AmiNilay/my-portfolio-assets/main/uploads/{filename}` URL is stored in MongoDB.
  - **Failover / Fallback:** Admin forms allow pasting Google Drive share links. API handlers automatically normalize Google Drive URLs into:
    - Thumbnails: `https://drive.google.com/thumbnail?id={FILE_ID}&sz=w1000` or `https://lh3.googleusercontent.com`
    - Previews: `https://drive.google.com/file/d/{FILE_ID}/preview`
  - Deletions in admin invoke `deleteFromGithub(url)` which parses owner, repository, and path directly from the URL, fetches the file SHA, and sends a `DELETE` request.

### 4. Portfolio Assistant (Chatbot Engine & Human Avatar)
* **Location:** [`src/components/chatbot/Chatbot.tsx`](file:///e:/my-portfolio/src/components/chatbot/Chatbot.tsx), [`src/app/api/chatbot/route.ts`](file:///e:/my-portfolio/src/app/api/chatbot/route.ts), [`src/app/api/chat/route.ts`](file:///e:/my-portfolio/src/app/api/chat/route.ts)
* **Smart answers (free, no API key):** `POST /api/chat` (public, 60 questions/IP/hour) runs [`src/lib/server/chatEngine.ts`](file:///e:/my-portfolio/src/lib/server/chatEngine.ts), which indexes Hero, About (bio, experience, education, skills, certifications), Projects, Posts, published Testimonials and the curated `Chatbot` rules (rebuilt every 2 min). Answer order: small talk → follow-ups on the previous topic (`context`) → a project/post/company named in the question → "does he know X?" (honest when X isn't listed) → live intents (projects, experience, current role, education, skills, AI tools, contact, location, availability, certifications, blog, testimonials) unless a curated rule matches its full phrase and contains a word live intents don't cover → curated rules → BM25 full-text search → honest fallback. Returns `{ reply, links, quickReplies, context, emotion }`. No LLM; the Anthropic SDK was removed because it breaks the Next 14 build and needed a paid key.
* **Admin:** `/admin/chatbot` shows which topics are answered live, a bank of recruiter questions, and a "Test the assistant" box returning the exact visitor answer ([`ChatbotGuide.tsx`](file:///e:/my-portfolio/src/components/admin/ChatbotGuide.tsx)). Resume/cv/download stays a local, instant trigger in the widget.
* **Logic:**
  - **Human avatar assistant (superseded 2026-10-22 by ChatbotMascot, section 21):** [`src/components/chatbot/HumanAvatar.tsx`](file:///e:/my-portfolio/src/components/chatbot/HumanAvatar.tsx) is a 3D-rendered style SVG character (gradient-shaded skin/hair/clothing, ambient occlusion, glossy irises, specular sphere gloss; redesigned 2026-10-22) whose pupils follow the pointer and whose head turns in CSS 3D perspective toward it, blinks naturally, and has 9 expressions: neutral, happy, excited, thinking, confused, sad, surprised, sleepy (45 s idle), annoyed (5 rapid clicks). The widget maps each reply's `emotion` to an expression; "not on the portfolio" answers show *sad*.
  - **Widget:** [`src/components/chatbot/Chatbot.tsx`](file:///e:/my-portfolio/src/components/chatbot/Chatbot.tsx) — draggable launcher with rotating teaser, Claude-style chat window (markdown-lite rendering + typewriter reveal via [`MessageContent.tsx`](file:///e:/my-portfolio/src/components/chatbot/MessageContent.tsx)), link chips, follow-up chips, starter questions, Escape to close, full-height sheet on mobile, hidden on `/admin`. Falls back to local keyword matching against `/api/chatbot` rules if `/api/chat` is unreachable.
  - **Sounds:** [`sounds.ts`](file:///e:/my-portfolio/src/components/chatbot/sounds.ts) synthesizes soft tones with the Web Audio API (no audio files). Off by default; the header speaker toggle persists the choice in `localStorage` (`chatbot_sound_enabled`).
  - **Auto-navigation (2026-10-22):** replies about one specific project or article carry `navigate` (`/projects/<slug>` or `/blog/<slug>`); the widget appends "Opening it for you…" and `router.push`es there after 1.2 s (skipped when already on that page).
  - **Smarter follow-ups (2026-10-22):** suggestion chips exclude questions the visitor already asked this session and top up from `FOLLOW_UP_POOL`, so suggestions keep moving the conversation forward.
  - **Fresh knowledge (2026-10-22):** `revalidatePublicPages()` and chatbot-rule CRUD call `invalidateKnowledge()`, so CMS edits reach answers immediately (60 s TTL otherwise).
  - **Special Triggers:** `resume` / `cv` / `résumé` is answered locally and instantly with a download button linked to the live résumé from `/api/hero` (`resumeUrl`, or the Google Drive `gDriveResume` as a view link).

### 5. App-Like Page Navigation & Touch Thresholding
* **Location:** [`src/components/layout/PageNavigation.tsx`](file:///e:/my-portfolio/src/components/layout/PageNavigation.tsx), [`src/app/(public)/HomeClient.tsx`](file:///e:/my-portfolio/src/app/(public)/HomeClient.tsx)
* **Logic:**
  - Provides a presentation-deck / mobile-native feel using Framer Motion slides across pages: `["/", "/projects", "/blog", "/about", "/contact"]`.
  - **Keyboard:** Left and Right arrow keys move across slides/pages (ignored inside `INPUT` and `TEXTAREA`).
  - **Touch / Swipe:** Prevents ghost swiping during normal scrolling by enforcing:
    1. Duration threshold: Swipes taking $> 600\text{ ms}$ are discarded (distinguishes taps/drags).
    2. Distance threshold: $|\Delta X| > 100\text{ px}$.
    3. Directional dominance: Horizontal delta must exceed vertical delta by a 2:1 ratio ($|\Delta X| > 2 \cdot |\Delta Y|$).
  - **Reload persistence (2026-10-22):** the home slider writes the active slide to the URL hash (`/#projects`, `/#blog`, `/#about`, `/#contact`) via `history.replaceState` and saves the slide's scroll offset in `sessionStorage` (`home_slide_scroll`); on load both are restored, so a refresh stays on the same section.

### 6. Web Push Notification Lifecycle
* **Location:** [`public/push-sw.js`](file:///e:/my-portfolio/public/push-sw.js), [`src/components/features/PushNotificationButton.tsx`](file:///e:/my-portfolio/src/components/features/PushNotificationButton.tsx), [`src/app/api/push/`](file:///e:/my-portfolio/src/app/api/push/)
* **Logic:**
  1. Button checks support first and shows a specific message when push can't work: insecure origin, unsupported browser, or iPhone/iPad not opened from the Home Screen (iOS only allows web push for installed PWAs, iOS 16.4+).
  2. Requests notification permission, then registers the **dedicated** worker `public/push-sw.js` on scope `/push/` and waits for it to activate.
  3. Subscribes with the VAPID public key (reusing an existing subscription) and POSTs it to `/api/push/subscribe` (upserted in MongoDB `Subscription`).
  4. Admin dispatches from `/admin/notifications` via `/api/push/broadcast`; 404/410 endpoints are pruned.
  5. `push-sw.js` shows the notification and focuses/opens the target URL on `notificationclick`.
* **Why a separate worker:** next-pwa generates `public/sw.js` (caching only, no `push` handler, gitignored) and is disabled in development. A dedicated worker on its own scope works in dev and prod without conflicting with it; push delivery doesn't depend on scope. Don't move push handling into `sw.js`.
* **Mobile UI:** below the `sm` breakpoint the button is an icon-only bell (`h-9 w-9`) so it doesn't crowd the navbar.

### 7. Content Protection & Anti-Theft Guard
* **Location:** [`src/components/features/ContentProtection.tsx`](file:///e:/my-portfolio/src/components/features/ContentProtection.tsx)
* **Logic:**
  - Prevents casual theft and uncredited copying of project content and images.
  - Overrides `contextmenu` (blocks right-click).
  - Overrides `dragstart` on all `img` elements.
  - Intercepts `keydown` to block `Ctrl+C`, `Ctrl+X`, `Ctrl+U` (view source), `Ctrl+S`, `Ctrl+P`, and `F12` (devtools).
  - Globally disables CSS text selection (`user-select: none`), while selectively re-enabling it on `input` and `textarea` so visitors can submit forms.

### 8. Markdown, KaTeX & Syntax Highlighting Engine
* **Location:** [`src/lib/server/markdownProcessor.ts`](file:///e:/my-portfolio/src/lib/server/markdownProcessor.ts)
* **Logic:**
  - Uses the **Unified / Remark / Rehype** ecosystem:
    - `remarkParse` -> `remarkGfm` (tables, strikethrough, autolinks) -> `remarkMath`
    - `remarkRehype` -> `rehypeRaw` (allows embedded HTML when safe) -> `rehypeKatex` (LaTeX math rendering)
    - `rehypeHighlight` (highlight.js syntax coloring) -> `rehypeStringify`
  - Runs a post-processor `addHeadingIds` that automatically injects unique `id="slug"` attributes to all `<h1-h6>` elements so `TableOfContents.tsx` can jump to anchors smoothly.

---

### 9. Performance: ISR Caching, Cache Priming & Background Prefetch
* **Location:** [`src/lib/server/publicData.ts`](file:///e:/my-portfolio/src/lib/server/publicData.ts), [`src/lib/server/revalidate.ts`](file:///e:/my-portfolio/src/lib/server/revalidate.ts), [`src/lib/clientCache.ts`](file:///e:/my-portfolio/src/lib/clientCache.ts), [`src/components/providers/CacheWarmer.tsx`](file:///e:/my-portfolio/src/components/providers/CacheWarmer.tsx)
* **Logic:**
  - Home, `/projects/[slug]`, and `/blog/[slug]` use `revalidate = 60`; the detail routes define `generateStaticParams` so every existing slug is pre-rendered at build (new slugs render on first visit, then cache).
  - Every CMS mutation handler calls `revalidatePublicPages()` (`revalidatePath("/", "layout")` + `revalidateTag("public-data")`) so edits go live immediately.
  - Public API GETs (`/api/hero`, `/api/about` incl. rendered `bioHtml`, `/api/projects` list, `/api/blog` list, `/api/testimonials`) are served from the Next data cache via `cachedPublic()` in [`src/lib/server/publicCache.ts`](file:///e:/my-portfolio/src/lib/server/publicCache.ts) (tag `public-data`, 300 s safety net) — no MongoDB round trip per visitor. Admin/draft (`?all=1`), `?slug=` and `?id=` reads stay uncached. The public `/api/blog` list omits `content` (fetch a post by slug/id for the body).
  - three.js/WebGL (GhostCursor) loads only after page load + idle via `useIdleReady()` ([`src/hooks/useIdleReady.ts`](file:///e:/my-portfolio/src/hooks/useIdleReady.ts)); GhostCursor is skipped on touch-only devices (`pointer: fine`).
  - `getHeroData()` (React `cache`) is shared by Home's `generateMetadata` and page; the Hero is server-rendered from it, and `HomeClient` primes the `hero_data` client-cache key during its first render.
  - `clientCache` dedupes in-flight requests per key; `primeCache` is browser-only (the module is a server-wide singleton during SSR).
  - `ChunkErrorReload` ([`src/components/providers/ChunkErrorReload.tsx`](file:///e:/my-portfolio/src/components/providers/ChunkErrorReload.tsx), root layout) reloads once on `ChunkLoadError` after a deploy (stale HTML asking for removed chunks).
  - `CacheWarmer` (root layout, skipped on `/admin`) prefetches `hero_data`, `about_data`, `projects_catalog`, `blog_posts`, and `testimonials` at idle time, so later navigation needs no API calls.
  - **Never import `@/lib/server/markdownProcessor` in a client component** — it pulls unified/remark/rehype/KaTeX/highlight.js (~225 KB) into the browser bundle. Process markdown on the server.
  - The Hero profile photo uses Next image optimization for allow-listed hosts (`canOptimizeImage`), turning the ~465 KB upload into a 19–54 KB WebP.

### 10. User-Flow Analytics (Phase 3)
* **Location:** [`src/components/analytics/PageFlowTracker.tsx`](file:///e:/my-portfolio/src/components/analytics/PageFlowTracker.tsx), [`src/app/api/analytics/track/route.ts`](file:///e:/my-portfolio/src/app/api/analytics/track/route.ts), [`src/app/api/admin/analytics/flow/route.ts`](file:///e:/my-portfolio/src/app/api/admin/analytics/flow/route.ts), [`src/app/(admin)/admin/analytics/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/analytics/page.tsx)
* **Logic:** On each public route change the tracker POSTs `{ sessionId, path, referrerPath }` (session id and previous path live in `sessionStorage`; no cookies, no PII). The admin endpoint aggregates `PageVisit` documents into per-page visits/entries/exits/exit rate and page→page transition counts for the dashboard (7/30/90-day ranges).

### 11. Testimonials / Recommendations
* **Location:** [`src/models/Testimonial.ts`](file:///e:/my-portfolio/src/models/Testimonial.ts), [`src/app/api/testimonials/route.ts`](file:///e:/my-portfolio/src/app/api/testimonials/route.ts), [`src/components/sections/Testimonials.tsx`](file:///e:/my-portfolio/src/components/sections/Testimonials.tsx), [`src/app/(admin)/admin/testimonials/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/testimonials/page.tsx)
* **Logic:** Managed from `/admin/testimonials` (add, edit, publish/unpublish, order, delete). Public `GET` returns only `published: true` entries; `GET ?all=1` includes drafts **only** with a valid `admin_token` cookie (checked in the handler, since middleware doesn't guard GETs). Rendered as a "Recommendations" section on the About page; hidden entirely when nothing is published. Published testimonials also feed the AI chatbot's knowledge base.

### 12. Discoverability (SEO & AI assistants)
* **Location:** [`src/app/og-image.png/route.tsx`](file:///e:/my-portfolio/src/app/og-image.png/route.tsx), [`src/app/llms.txt/route.ts`](file:///e:/my-portfolio/src/app/llms.txt/route.ts), [`src/lib/server/profileData.ts`](file:///e:/my-portfolio/src/lib/server/profileData.ts), [`src/app/(public)/page.tsx`](file:///e:/my-portfolio/src/app/(public)/page.tsx)
* **Logic:** `/og-image.png` is generated by `ImageResponse` on the **Edge runtime** (Next 14.1's Node renderer (originally; now on 14.2.35) breaks on Windows font paths) and cached for a day; every `og-image.png` metadata reference resolves to it. `getProfile()` feeds both the home page's schema.org `Person` JSON-LD (escaped with `<`) and `/llms.txt` (markdown summary for AI assistants, revalidated hourly). Since 2026-10-22, [`robots.ts`](file:///e:/my-portfolio/src/app/robots.ts) explicitly allows AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot-Extended, CCBot), and Hero's `socialInstagram` joins GitHub/LinkedIn/X in JSON-LD `sameAs` and `/llms.txt`.

### 13. Admin MCP Server (AI agents manage the CMS) — added 2026-10-22
* **Location:** [`src/app/api/mcp/route.ts`](file:///e:/my-portfolio/src/app/api/mcp/route.ts), [`src/lib/server/mcpTools.ts`](file:///e:/my-portfolio/src/lib/server/mcpTools.ts)
* **Protocol:** Model Context Protocol over Streamable HTTP, stateless JSON responses (`initialize`, `ping`, `tools/list`, `tools/call`; notifications get `202`; `GET` is `405`). No SDK dependency, no cost.
* **Auth:** `Authorization: Bearer <MCP_TOKEN>` (separate from `ADMIN_SECRET`, 16+ chars, since 2026-11-05), compared with `timingSafeEqual`; refused when `MCP_TOKEN` is unset or too short. `/api/mcp` is in `publicApiRoutes` only because agents can't hold the `admin_token` cookie — the route enforces auth itself.
* **Tools:** `list_projects`, `get_project`, `create_project`, `update_project`, `delete_project`, `list_posts`, `get_post`, `create_post`, `update_post`, `delete_post`, `get_about`, `update_about`, `get_hero`, `update_hero`. Ids accept a Mongo `_id` or slug; images are URLs / Google Drive links (Drive links converted to thumbnail URLs). Every write calls `revalidatePublicPages()`.
* **Connect (Claude Code):** `claude mcp add --transport http portfolio https://nilay-naha-portfolio.vercel.app/api/mcp --header "Authorization: Bearer <MCP_TOKEN>"`.
* **Shared protocol:** [`src/lib/server/mcpProtocol.ts`](file:///e:/my-portfolio/src/lib/server/mcpProtocol.ts) holds JSON-RPC handling for both MCP routes.
* **Public read-only MCP (2026-10-22):** `POST /api/mcp/public` (no auth, 120 req/IP/hour via [`rateLimit.ts`](file:///e:/my-portfolio/src/lib/rateLimit.ts)) — `get_profile`, `list_projects`, `get_project`, `list_posts`, `get_post`, `search_portfolio`, `match_job_description`. Published content only. Recruiters' AI agents connect with `claude mcp add --transport http nilay-portfolio https://nilay-naha-portfolio.vercel.app/api/mcp/public`.

### 14. Recruiter Tools — added 2026-10-22
* **Job match:** `/match` page + `POST /api/match` (public, 30 req/IP/hour) → [`src/lib/server/jobMatch.ts`](file:///e:/my-portfolio/src/lib/server/jobMatch.ts): ~75 canonical skills with aliases (JS→JavaScript, Postgres→PostgreSQL, k8s→Kubernetes). Score = 75% skill coverage + 25% BM25 relevance; returns matched skills with evidence, honestly-listed missing skills, and relevant projects/experience.
* **Tailored résumé:** `/resume/tailored` (noindex) builds a one-page A4 résumé from CMS data prioritising the JD's skills; "Download PDF" = `window.print()` with print CSS. JD comes from `?jd=` or sessionStorage; `POST /api/match {jd, resume: true}` returns the data.
* **Smart search:** Command Palette toggle "Smart search (AI, on-device)" lazy-loads Transformers.js 3.7.6 from jsDelivr + `Xenova/all-MiniLM-L6-v2` ([`semanticSearch.ts`](file:///e:/my-portfolio/src/lib/semanticSearch.ts)); cosine ranking, keyword fallback, zero initial-bundle cost.
* **How I use AI:** `/ai` renders About `aiWorkflow` markdown (Admin → About); empty → honest list of selected AI tools.

### 15. Chatbot Voice & Languages — added 2026-10-22
* [`src/components/chatbot/language.ts`](file:///e:/my-portfolio/src/components/chatbot/language.ts): mic button (Web Speech recognition), read-aloud toggle (`speechSynthesis`, `chatbot_speak_enabled`), language picker (`chatbot_lang`: en, hi, bn, ta, te, mr, es, fr, de). Script-based detection for Indic languages; translation via Chrome's on-device Translator API (138+), English fallback with a note elsewhere. Nothing sent to third parties.

### 16. Project Case Studies & Evals — added 2026-10-22
* `Project` gains `problem`, `approach`, `results` (markdown), `metrics[{label,value,hint}]`, `evaluation{dataset,method,results,benchmarks[{name,score,baseline}]}`. Edited in [`CaseStudyEditor.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/projects/CaseStudyEditor.tsx); rendered by [`ProjectCaseStudy.tsx`](file:///e:/my-portfolio/src/components/projects/ProjectCaseStudy.tsx) (hidden when empty). Also settable via MCP `PROJECT_FIELDS`.

### 18. Rich Content, Drive Media, Admin Theme & Deploy Timestamp — added 2026-10-22
* **Rich content:** [`markdownProcessor.ts`](file:///e:/my-portfolio/src/lib/server/markdownProcessor.ts) (exports `processContent`, `sanitizeHeroHtml`) renders blog, project description/case study, About `bioHtml` (from `GET /api/about`) and `/ai`. HTML-first content skips Markdown parsing. Media lines `::image|gif|video|embed[Caption](url)` and bare Drive/YouTube links → `<figure class="media-frame">`. Sanitiser allows design HTML, safe inline styles, scoped `<style>`, iframes only from Drive/Docs/YouTube/Vimeo/CodePen/CodeSandbox/StackBlitz. Design classes live in the *Rich content* section of `globals.css`. Admin editors preview via `POST /api/admin/preview` + [`RichPreview.tsx`](file:///e:/my-portfolio/src/components/admin/RichPreview.tsx). Authoring guide: [`docs/AI_CONTENT_PROMPT.md`](file:///e:/my-portfolio/docs/AI_CONTENT_PROMPT.md).
* **Drive media:** [`driveMedia.ts`](file:///e:/my-portfolio/src/lib/driveMedia.ts) (incl. `projectImageUrl` for project cards/detail) + [`MediaFrame.tsx`](file:///e:/my-portfolio/src/components/ui/MediaFrame.tsx) (image / animated GIF / Drive video preview / mp4 / YouTube). Used for covers, logos, college images, testimonials, Home and About media. `#gif` / `#video` suffix hints on Drive links. Legacy `<iframe>` embed strings: never inject as HTML — render with `SafeEmbed` (allow-listed src via `iframeSrcFromHtml`; `EMBED_IFRAME_HOSTS` is shared with the content sanitizer) and store via `canonicalIframe`. Hero `badgeText`/`badge`/`subtitle` pass through `sanitizeInlineHtml` / `sanitizeHeroHtml` (markdownProcessor) on save and read.
* **Separate Home vs About media:** About renders `About.gDriveProfilePic` → `About.image` → falls back to Hero media only when empty.
* **Admin always light:** inline pre-paint script in `(admin)/layout.tsx` + `AdminLayoutClient` MutationObserver strip `dark` on `/admin`; visitor theme restored on exit.
* **Last updated:** `next.config.js` → `NEXT_PUBLIC_LAST_DEPLOYED` (latest commit time via `git log -1`, fallback build time) via [`lastDeployed.ts`](file:///e:/my-portfolio/src/lib/lastDeployed.ts); shown in Hero (IST) and Admin → Home.

### 19. Security, Drafts, Insights & Claude-style Chat — added 2026-10-22
* **Admin session:** [`adminAuth.ts`](file:///e:/my-portfolio/src/lib/adminAuth.ts) — HMAC-SHA256 signed `admin_token` (7-day expiry, httpOnly, secure, sameSite=strict), edge-safe. Login: constant-time compare, 5 tries/IP/15 min + 30/instance, randomised failure delay. `/api/auth/check` uses the session.
* **Middleware:** verifies the session for `/admin` and all mutating APIs, guards `/api/admin/**` + `?all=1` reads, enforces same-origin for cookie writes, 25 MB body cap. Public routes: contact, auth/login, auth/logout, push/subscribe, views, analytics/track, chat, mcp (bearer), mcp/public, match.
* **Rate limits:** [`rateLimit.ts`](file:///e:/my-portfolio/src/lib/rateLimit.ts) sliding window per route+IP (per serverless instance). Contact 3/h, views 60/h (+1 view per post/IP/30 min), analytics 300/h, push 10/h, chat 60/h, match 30/h, public MCP 120/h (requests and tool calls, each batch entry counts), admin MCP 300/h (10 bad tokens/15 min lockout), admin writes 120/min.
* **Validation & audit:** [`audit.ts`](file:///e:/my-portfolio/src/lib/server/audit.ts) (`sanitizeMongo`, `pickFields`, `isObjectId`, `writeErrorResponse`, audit logger) + `AuditLog` model (180-day TTL, hashed IP). Viewable at `/admin/security` / `GET /api/admin/audit`. Contact form: honeypot + 2.5 s minimum fill time; `GET /api/contact` is admin-only. Push subscriber count is admin-only.
* **Headers:** HSTS preload, nosniff, X-Frame-Options SAMEORIGIN, Referrer-Policy, Permissions-Policy (microphone=self), COOP, CSP (self + jsDelivr/Hugging Face for smart search, GitHub API; frame-src allows any https origin for project live demos, while content iframes stay limited to the sanitizer allow-list). Admin pages: `no-store` + noindex.
* **Drafts:** [`visibility.ts`](file:///e:/my-portfolio/src/lib/server/visibility.ts) — public APIs, pages (404), chatbot, sitemap, llms.txt and JSON-LD show published content only; admin fetches use `?all=1`. Sitemap bug fixed (blog posts were never listed).
* **ContentProtection** is mounted for public pages (off on `/admin` and `/resume`); inputs, chat and `[data-allow-select]` keep copy/paste.
* **Chat insights:** `ChatLog` model (180-day TTL, hashed IP) written fire-and-forget by `/api/chat`; `GET /api/admin/chat-insights?days=` → `/admin/insights` (totals, top questions/topics, unanswered = content gaps, daily volume).
* **GitHub activity:** `GET /api/github` (1 h cache, optional `GITHUB_TOKEN`) → `GitHubActivity.tsx` *Currently Building* on About.
* **Book a call:** Hero `bookingUrl` → Contact page card. **Interactive demos:** Project `demoEmbed` → click-to-load sandboxed iframe ([`ProjectDemo.tsx`](file:///e:/my-portfolio/src/components/projects/ProjectDemo.tsx)).
* **Chat UI:** Claude-style warm palette, settings `⋯` menu (language, read-aloud, sounds, new chat), auto-grow composer. **3D avatar:** [`Avatar.tsx`](file:///e:/my-portfolio/src/components/chatbot/Avatar.tsx) shows the SVG instantly, then idle-loads [`Avatar3D.tsx`](file:///e:/my-portfolio/src/components/chatbot/Avatar3D.tsx) (procedural three.js head, ~150–180 KB gz, paused offscreen); message avatars use a captured snapshot.
* **Removed (verified unused):** `lib/db.ts`, `lib/models/*`, `lib/auth.ts`, `components/theme-provider.tsx`, admin `AboutEditor`/`HomeEditor`/`BlogForm`/`AdminNav`, sections `FeaturedProjects`/`ProjectsSection`/`AboutPreview`/`Skills`/`ContactCTA`.

### 20. API Docs (OpenAPI + Swagger) & Shared Skill Picker — added 2026-10-22
* **OpenAPI 3.1:** [`openapi.ts`](file:///e:/my-portfolio/src/lib/server/openapi.ts) documents all 26 API paths (48 operations), tagged Public / Recruiter / AI-MCP / Content / Admin / Analytics / Push, with `adminSession` cookie and `mcpBearer` security, rate limits and examples. Served at `GET /api/openapi.json` (CORS *, 1 h cache). **Update the spec whenever an API route changes.**
* **Swagger UI:** `/api-docs` (themed, swagger-ui-dist 5.17.14 from jsDelivr, loaded only on that page; CSP style-src allows jsDelivr).
* **Skill picker:** [`SkillPicker.tsx`](file:///e:/my-portfolio/src/components/admin/SkillPicker.tsx) (+ `SkillIcon`) is shared by Admin → About (skills) and Admin → Home (tech marquee, stored as comma list of catalog names). Catalog [`skillData.ts`](file:///e:/my-portfolio/src/lib/skillData.ts) = 286 entries incl. AI coding agents, agent frameworks, RAG/vector, LLMOps/evals, inference/fine-tuning, modern web, backend SaaS, infra/security, data engineering. Never rename existing names (saved selections depend on them).

### 21. Chatbot logo, topic scope and tests — updated 2026-12-24
* [`ChatbotLogo.tsx`](file:///e:/my-portfolio/src/components/chatbot/ChatbotLogo.tsx): inline SVG chat bubble with a spark (teal light / amber dark). Replaced the face image.
* [`chatScope.ts`](file:///e:/my-portfolio/src/lib/server/chatScope.ts): the assistant answers about the portfolio only; unrelated requests are declined (`offTopic`, listed separately in Admin → Insights and not counted as a content gap).
* `npm run test:chatbot` ([`scripts/test-chatbot.js`](file:///e:/my-portfolio/scripts/test-chatbot.js)) checks on-topic and off-topic questions on made-up data. Run it after changing the engine.

### 17. Hero Tech Marquee & Education Media — added 2026-10-22
* Hero tech chips auto-scroll continuously; list (chip editor, reorder) and `techMarqueeSpeed` (seconds per loop, default 40) edited in Admin → Home. Inline animation so Windows reduced-motion halves speed instead of freezing. Hero no longer clips at md widths/short heights (removed `h-full md:overflow-hidden`; avatar `clamp(132px, min(26vw, 42dvh), 380px)`).
* Education entries gain `institutionLinkedin`, `location`, `image` (large 16:9 banner on About). Skill catalog ([`skillData.ts`](file:///e:/my-portfolio/src/lib/skillData.ts)) expanded 62 → 172 incl. mobile, automation/scraping, Bitbucket, cloud/DevOps, testing.

## Exhaustive File-by-File Dictionary

### Root Configuration Files

| File | Purpose & Logic |
| :--- | :--- |
| [`.env.local`](file:///e:/my-portfolio/.env.local) | Environment configuration containing database credentials, GitHub tokens, VAPID push keys, and admin authentication secrets. |
| [`.gitignore`](file:///e:/my-portfolio/.gitignore) | Git exclusion patterns (ignores `node_modules`, `.next`, `.env*.local`, PWA service worker outputs, and temporary OS files). |
| [`.hintrc`](file:///e:/my-portfolio/.hintrc) | Webhint configuration for checking accessibility and cross-browser HTML compliance. |
| [`index.js`](file:///e:/my-portfolio/index.js) | **Root PWA Service Worker.** Listens for `push` events to display notifications with badge/vibration and handles `notificationclick` window focus/opening. |
| [`next-env.d.ts`](file:///e:/my-portfolio/next-env.d.ts) | Auto-generated Next.js TypeScript declarations. |
| [`next.config.js`](file:///e:/my-portfolio/next.config.js) | Wraps Next config with `next-pwa`. Whitelists remote image hosts (`avatars.githubusercontent.com`, `raw.githubusercontent.com`, `drive.google.com`, `lh3.googleusercontent.com`) and excludes build manifests from SW cache. |
| [`package.json`](file:///e:/my-portfolio/package.json) | Declares project dependencies (Next 14, React 18, Mongoose, Framer Motion, KaTeX, Unified, Web-Push, Lucide) and npm scripts (`dev`, `build`, `start`, `lint`). |
| [`postcss.config.js`](file:///e:/my-portfolio/postcss.config.js) | PostCSS plugin setup for Tailwind CSS and Autoprefixer. |
| [`tailwind.config.js`](file:///e:/my-portfolio/tailwind.config.js) | Tailwind CSS theme definitions, CSS variable bindings (`primary`, `background`, `foreground`), typography plugins, and custom animation keyframes. |
| [`tsconfig.json`](file:///e:/my-portfolio/tsconfig.json) | TypeScript configuration with strict checking and `@/*` alias pointing to `src/*`. |
| [`docs/PROJECT_DOCUMENTATION.md`](file:///e:/my-portfolio/docs/PROJECT_DOCUMENTATION.md) | High-level technical decisions and engineering solutions documentation. |
| [`README.md`](file:///e:/my-portfolio/README.md) | Project showcase, overview, live link, tech stack table, and local quick-start guide. |
| [`CLAUDE.md`](file:///e:/my-portfolio/CLAUDE.md) | Persistent rules and agentic loop protocol for Claude Code and coding agents. |
| [`docs/RULES.md`](file:///e:/my-portfolio/docs/RULES.md) | Developer guidelines and invariant rules quick-reference. |
| [`docs/STANDOUT_FEATURES.md`](file:///e:/my-portfolio/docs/STANDOUT_FEATURES.md) | Portfolio rating, shipped standout features and future feature ideas. |
| [`docs/AI_CONTENT_PROMPT.md`](file:///e:/my-portfolio/docs/AI_CONTENT_PROMPT.md) | Copy-paste AI prompt and the full reference for supported rich content (HTML/CSS, design classes, Drive media lines). Keep in sync with `markdownProcessor`. |
| [`AGENTS.md`](file:///e:/my-portfolio/AGENTS.md) | Workspace rules recognized by Antigravity, Claude Code, and agentic assistants. |
| [`GEMINI.md`](file:///e:/my-portfolio/GEMINI.md) | Workspace rules discovered and loaded by Antigravity on every turn. |
| [`CODEBASE_MAP.md`](file:///e:/my-portfolio/CODEBASE_MAP.md) | Definitive file-by-file logic guide and system architecture map. |

---

### Public Static Assets (`public/`)

| File | Purpose |
| :--- | :--- |
| [`apple-touch-icon.png`](file:///e:/my-portfolio/public/apple-touch-icon.png) | iOS home-screen bookmark icon. |
| [`favicon.ico`](file:///e:/my-portfolio/public/favicon.ico) | Browser tab shortcut icon. |
| [`icon-dark.png`](file:///e:/my-portfolio/public/icon-dark.png) | Dark-mode specific favicon/app icon. |
| [`icon-light.png`](file:///e:/my-portfolio/public/icon-light.png) | Light-mode specific favicon/app icon. |
| [`manifest.json`](file:///e:/my-portfolio/public/manifest.json) | Web App Manifest configuration for PWA installation (name, icons, display mode `standalone`, theme colors). |

---

### Application Entrypoints & Layouts (`src/app/`)

| File | Purpose & Logic |
| :--- | :--- |
| [`src/middleware.ts`](file:///e:/my-portfolio/src/middleware.ts) | Edge execution interceptor. Validates admin cookies for `/admin` pages and enforces authorization on mutating API routes while preserving public POST endpoints. |
| [`src/app/globals.css`](file:///e:/my-portfolio/src/app/globals.css) | Global stylesheet. Configures Tailwind base utilities, CSS theme variables, code block highlight styling, and custom scrollbar overrides. |
| [`src/app/layout.tsx`](file:///e:/my-portfolio/src/app/layout.tsx) | Root application layout. Injects Google Inter font, OpenGraph & Twitter SEO metadata, PWA manifest links, `ThemeProvider`, `Navbar`, `PageNavigation`, `CommandPalette`, and `Chatbot`. |
| [`src/app/loading.tsx`](file:///e:/my-portfolio/src/app/loading.tsx) | Global fallback loading spinner using Lucide icons during React Suspense page transitions. |
| [`src/app/not-found.tsx`](file:///e:/my-portfolio/src/app/not-found.tsx) | Custom animated 404 error page with quick navigation back to home. |
| [`src/app/robots.ts`](file:///e:/my-portfolio/src/app/robots.ts) | Metadata route generating `robots.txt` dynamically; disallows search crawlers from accessing `/admin/` and `/api/`. |
| [`src/app/sitemap.ts`](file:///e:/my-portfolio/src/app/sitemap.ts) | Metadata route generating XML sitemap dynamically by fetching all active Blog slugs and Project slugs from MongoDB. |
| [`src/app/template.tsx`](file:///e:/my-portfolio/src/app/template.tsx) | Page transition wrapper animating opacity and Y-translation on every route change with Framer Motion. |

---

### Admin CMS Suite (`src/app/(admin)/`)

| File | Purpose & Logic |
| :--- | :--- |
| [`layout.tsx`](file:///e:/my-portfolio/src/app/(admin)/layout.tsx) | Wraps all admin pages with `AdminLayoutClient` for unified sidebar, navigation, and auth guard. |
| [`admin/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/page.tsx) | Root admin redirector. Automatically navigates users to `/admin/dashboard`. |
| [`admin/login/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/login/page.tsx) | macOS Security-inspired login interface with frosted glass card, ambient radial mesh glow, window traffic controls, and spring unlock button. |
| [`admin/dashboard/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/dashboard/page.tsx) | Apple Bento metrics dashboard displaying real-time project counts, blog post metrics, unread inquiries counter, segmented filters, and direct reply/delete actions. |
| [`admin/home/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/home/page.tsx) | Visual Hero Studio. Frosted cards for browser tab title/SEO metadata, headline, availability status, social links, live stat counters, profile picture cropper, and GitHub + Google Drive PDF resume uploaders. |
| [`admin/about/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/about/page.tsx) | Visual About Me Studio. Manages bio, location, Google Drive portrait fallback, reorderable academic journey cards, categorized technical skills, experience entries, and certifications. |
| [`admin/projects/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/projects/page.tsx) | Apple-designed project inventory with live search toolbar, status filter pills (All, Published, Draft, Featured), fitted thumbnails without crop, and spring delete confirmation modals. |
| [`admin/projects/[id]/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/projects/[id]/page.tsx) | Comprehensive project authoring tool. Features auto-slug generator, direct image uploader accepting any aspect ratio uncut with optional reframe/crop modal, Google Drive fallback processor, macOS browser frame switcher, fitted containment stages, tag management, and QuickLook preview modal. |
| [`admin/blog/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/blog/page.tsx) | Editorial post manager with search toolbar, category filter pills, reading time badges, copy link feedback, featured toggle, and delete confirmation modal. |
| [`admin/blog/[id]/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/blog/[id]/page.tsx) | Markdown & rich-text blog post editor. Features macOS QuickLook preview, auto-slug generator, cover image upload to GitHub, Google Drive fallback, tag management, project linker, word/reading counter, and SEO social metadata accordion. |
| [`admin/chatbot/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/chatbot/page.tsx) | Chatbot rule intelligence panel. Frosted rule composer with fuzzy keyword tag manager, bot answer preview bubbles, quick reply chips, and dynamic inline link manager. |
| [`admin/analytics/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/analytics/page.tsx) | User-flow dashboard: sessions, page views, top page→page transitions, drop-off by page. |
| [`admin/testimonials/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/testimonials/page.tsx) | Testimonial manager: add/edit, publish/unpublish, ordering, delete. |
| [`admin/notifications/page.tsx`](file:///e:/my-portfolio/src/app/(admin)/admin/notifications/page.tsx) | Web Push notification broadcaster. Audience reach metric card, broadcast composer, and real-time interactive **Apple iOS lock-screen push notification preview**. |

---

### Public Facing Pages (`src/app/(public)/`)

| File | Purpose & Logic |
| :--- | :--- |
| [`page.tsx`](file:///e:/my-portfolio/src/app/(public)/page.tsx) | Server component shell for the homepage; provides SEO metadata and renders `HomeClient`. |
| [`HomeClient.tsx`](file:///e:/my-portfolio/src/app/(public)/HomeClient.tsx) | App-like full-screen slider containing `<Hero />`, `<ProjectsPage />`, `<BlogPage />`, `<AboutPage />`, and `<ContactPage />` with touch swipe and arrow key pagination. |
| [`about/page.tsx`](file:///e:/my-portfolio/src/app/(public)/about/page.tsx) | Server component shell providing OpenGraph metadata and rendering `AboutClient`. |
| [`about/AboutClient.tsx`](file:///e:/my-portfolio/src/app/(public)/about/AboutClient.tsx) | Apple-designed interactive executive profile featuring sticky frosted segmented sub-nav, squircle portrait card with live activity chip, At-a-Glance bento metrics, experience and academic achievement timeline cards, hardware-inspired technical arsenal, verified credentials, and Apple Studio CTA banner. |
| [`projects/page.tsx`](file:///e:/my-portfolio/src/app/(public)/projects/page.tsx) | Public projects catalog page shell with metadata. |
| [`projects/ProjectsClient.tsx`](file:///e:/my-portfolio/src/app/(public)/projects/ProjectsClient.tsx) | Apple-designed engineering works showcase featuring Spotlight live search, critically damped spring segmented filter pills (`layoutId="projectActiveFilter"`), marquee featured case study hero, tactile bento cards with macOS window chrome, and direct GitHub/Live link chips. |
| [`projects/[slug]/page.tsx`](file:///e:/my-portfolio/src/app/(public)/projects/[slug]/page.tsx) | Dynamic server component pre-fetching project details, neighbor links, and server-side markdown transformation for instantaneous zero-waterfall page rendering with OpenGraph metadata. |
| [`projects/[slug]/ProjectDetailsClient.tsx`](file:///e:/my-portfolio/src/app/(public)/projects/[slug]/ProjectDetailsClient.tsx) | Apple-grade case study reader accepting instant server-prefetched data, top reading progress bar, floating glassmorphic reading dock, Focus Mode toggle, executive summary bento metrics, macOS Terminal code blocks with copy feedback, macOS browser mockup frame, linked deep-dive blog publication card, and sticky Table of Contents. |
| [`blog/page.tsx`](file:///e:/my-portfolio/src/app/(public)/blog/page.tsx) | Blog archive server shell with metadata. |
| [`blog/BlogClient.tsx`](file:///e:/my-portfolio/src/app/(public)/blog/BlogClient.tsx) | Apple-designed editorial publication index featuring App Store Today-style featured editorial hero, translucent glassmorphic segmented controls, critically damped physics springs, Spotlight-style reactive search, instant prefetching on article links, and tactile physical press feedback. |
| [`blog/[slug]/page.tsx`](file:///e:/my-portfolio/src/app/(public)/blog/[slug]/page.tsx) | Dynamic server component pre-fetching article data and author metadata directly on the server to pass to `BlogPostClient` for instantaneous, zero-delay rendering with OpenGraph metadata. |
| [`blog/[slug]/BlogPostClient.tsx`](file:///e:/my-portfolio/src/app/(public)/blog/[slug]/BlogPostClient.tsx) | Apple-designed long-form article reader with instant server hydration, top reading progress bar, floating translucent toolbar (back navigation, reading time, live view count, Focus Mode toggle, clipboard share), macOS window code blocks with copy action, ergonomic line-length typography, sticky Table of Contents, author profile card, and linked project case studies. |
| [`contact/page.tsx`](file:///e:/my-portfolio/src/app/(public)/contact/page.tsx) | Public contact page shell with metadata. |
| [`contact/ContactClient.tsx`](file:///e:/my-portfolio/src/app/(public)/contact/ContactClient.tsx) | Apple-designed single-screen communications studio featuring macOS window chrome composer, compact bento cards, zero-scroll desktop viewport fitting, critically damped spring physics for tactile interactions, clipboard HUD toast, and privacy guarantee capsule. |
| [`resume/page.tsx`](file:///e:/my-portfolio/src/app/(public)/resume/page.tsx) | Redirects to the live résumé from Admin → Home (uploaded PDF, else Drive link), falling back to `/resume/tailored`. |

---

### Backend REST API Route Handlers (`src/app/api/`)

| File | Methods | Purpose & Logic |
| :--- | :--- | :--- |
| [`about/route.ts`](file:///e:/my-portfolio/src/app/api/about/route.ts) | `GET`, `PUT` | Fetches and updates developer profile information (bio, skills, education, experience). |
| [`auth/check/route.ts`](file:///e:/my-portfolio/src/app/api/auth/check/route.ts) | `GET` | Validates admin status against `x-admin-secret` header using `@/lib/auth`. |
| [`auth/login/route.ts`](file:///e:/my-portfolio/src/app/api/auth/login/route.ts) | `POST` | Validates credentials against `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Sets `admin_token` cookie. |
| [`auth/logout/route.ts`](file:///e:/my-portfolio/src/app/api/auth/logout/route.ts) | `POST` | Invalidates session by setting an expired `admin_token` cookie with `maxAge: 0`. |
| [`blog/route.ts`](file:///e:/my-portfolio/src/app/api/blog/route.ts) | `GET`, `POST`, `PUT`, `DELETE` | Full CRUD for blog posts. Handles multipart form data, parses Google Drive URLs, and uploads images to GitHub via `@/lib/server/githubUpload`. |
| [`blog/[id]/route.ts`](file:///e:/my-portfolio/src/app/api/blog/[id]/route.ts) | `GET`, `PUT`, `DELETE` | Specific blog post lookups and mutations by MongoDB ID. |
| [`chatbot/route.ts`](file:///e:/my-portfolio/src/app/api/chatbot/route.ts) | `GET`, `POST`, `PUT`, `DELETE` | CRUD endpoints for chatbot response rules, keyword arrays, quick replies, and suggested links. |
| [`contact/route.ts`](file:///e:/my-portfolio/src/app/api/contact/route.ts) | `POST`, `GET` | Handles contact form submissions with an in-memory IP rate limiter (max 3 messages per hour). Saves messages to MongoDB `Contact` model. |
| [`hero/route.ts`](file:///e:/my-portfolio/src/app/api/hero/route.ts) | `GET`, `PUT` | Gets and updates Hero banner data, social links, stats, profile pictures, and uploaded PDF resumes. Handles asset deletion on replace. |
| [`projects/route.ts`](file:///e:/my-portfolio/src/app/api/projects/route.ts) | `GET`, `POST`, `PUT`, `DELETE` | CRUD for portfolio projects. Supports lookup by slug or ID, image upload to GitHub, and Google Drive thumbnail conversion. |
| [`push/subscribe/route.ts`](file:///e:/my-portfolio/src/app/api/push/subscribe/route.ts) | `POST` | Stores or updates Web Push subscriptions (`endpoint`, `p256dh`, `auth`) in the MongoDB `Subscription` collection. |
| [`push/broadcast/route.ts`](file:///e:/my-portfolio/src/app/api/push/broadcast/route.ts) | `GET`, `POST` | `GET` returns subscriber count. `POST` transmits push messages using VAPID keys via `web-push`, automatically pruning expired/unregistered endpoints. |
| [`chat/route.ts`](file:///e:/my-portfolio/src/app/api/chat/route.ts) | `POST` (public) | Free portfolio assistant (`src/lib/server/chatEngine.ts`) answering from live CMS content; rate-limited per IP. |
| [`upload/route.ts`](file:///e:/my-portfolio/src/app/api/upload/route.ts) | `POST` (admin) | Image upload (PNG/JPG/WebP/SVG/GIF, ≤3 MB) to the GitHub assets repo; used for company logos. |
| [`testimonials/route.ts`](file:///e:/my-portfolio/src/app/api/testimonials/route.ts) | `GET`, `POST`, `PUT`, `DELETE` | Testimonial CRUD. Public GET = published only; `?all=1` + admin cookie includes drafts. |
| [`analytics/track/route.ts`](file:///e:/my-portfolio/src/app/api/analytics/track/route.ts) | `POST` (public) | Records a `PageVisit` (session id, path, previous path). |
| [`admin/analytics/flow/route.ts`](file:///e:/my-portfolio/src/app/api/admin/analytics/flow/route.ts) | `GET` | Aggregated user-flow stats for `/admin/analytics` (`?days=` 7, 30, or 90). |
| [`mcp/route.ts`](file:///e:/my-portfolio/src/app/api/mcp/route.ts) | `POST` (bearer token) | Admin MCP server for AI agents (see subsystem 13). |
| [`views/route.ts`](file:///e:/my-portfolio/src/app/api/views/route.ts) | `POST` | Atomic counter route. Uses MongoDB `$inc: { views: 1 }` on `Post` models identified by slug. |

---

### UI & Layout Component Library (`src/components/`)

#### Admin Components (`src/components/admin/`)
* [`AdminLayoutClient.tsx`](file:///e:/my-portfolio/src/components/admin/AdminLayoutClient.tsx): macOS Sequoia-styled studio layout featuring frosted glass materials, breadcrumb navigation, production status indicators, theme adaptation, and responsive mobile drawer.
* [`AdminSidebar.tsx`](file:///e:/my-portfolio/src/components/admin/AdminSidebar.tsx): macOS dock & sidebar with window traffic light dots, categorized navigation groups (Overview, Content Studio, Intelligence), Apple spring active pill (`layoutId="adminSidebarPill"`), live portfolio link, and integrated sign-out trigger.
* [`BlogForm.tsx`](file:///e:/my-portfolio/src/components/admin/BlogForm.tsx): Apple-styled standalone post authoring component with frosted input cards and macOS QuickLook modal.
* [`AboutEditor.tsx`](file:///e:/my-portfolio/src/components/admin/AboutEditor.tsx): Legacy controlled form handling bio, skills, education, work experience, and certifications.
* [`AdminNav.tsx`](file:///e:/my-portfolio/src/components/admin/AdminNav.tsx): Legacy top header bar component.
* [`HomeEditor.tsx`](file:///e:/my-portfolio/src/components/admin/HomeEditor.tsx): Legacy hero form component.

#### Blog Components (`src/components/blog/`)
* [`ReadingProgress.tsx`](file:///e:/my-portfolio/src/components/blog/ReadingProgress.tsx): Fixed top horizontal progress bar tracking scroll depth through an article.
* [`TableOfContents.tsx`](file:///e:/my-portfolio/src/components/blog/TableOfContents.tsx): Sticky sidebar that extracts headings (`h2`, `h3`) from article content and highlights active heading on scroll.

#### Layout Components (`src/components/layout/`)
* [`Navbar.tsx`](file:///e:/my-portfolio/src/components/layout/Navbar.tsx): Apple-designed floating glass capsule navigation with continuous rounded geometry, Framer Motion sliding spring indicator (`layoutId="navbar-active-pill"`), dual-mode route & slide awareness (`/` slide syncing and standalone route matching), theme switcher, and mobile glass sheet drawer.
* [`PageNavigation.tsx`](file:///e:/my-portfolio/src/components/layout/PageNavigation.tsx): High-performance swipe and arrow-key listener orchestrating horizontal slide navigation, clickable desktop dot indicators synchronized with active slides, and edge hints on mobile.

#### Section Components (`src/components/sections/`)
* [`AboutPreview.tsx`](file:///e:/my-portfolio/src/components/sections/AboutPreview.tsx): Compact biography teaser with link to the complete `/about` page.
* [`ContactCTA.tsx`](file:///e:/my-portfolio/src/components/sections/ContactCTA.tsx): Call-to-action banner driving recruiter inquiries to `/contact`.
* [`FeaturedProjects.tsx`](file:///e:/my-portfolio/src/components/sections/FeaturedProjects.tsx): Apple-designed curated showcase card grid with continuous corners, macOS browser frame accents, direct case study links, and responsive CTAs.
* [`Hero.tsx`](file:///e:/my-portfolio/src/components/sections/Hero.tsx): Dynamic hero section with animated headlines, profile avatar, status pill, CTA buttons, and tech stack tags. Accepts server-rendered `initialData`.
* [`Testimonials.tsx`](file:///e:/my-portfolio/src/components/sections/Testimonials.tsx): "Recommendations" cards on the About page; renders nothing until a testimonial is published.
* [`ProjectsSection.tsx`](file:///e:/my-portfolio/src/components/sections/ProjectsSection.tsx): Modular project listing section.
* [`Skills.tsx`](file:///e:/my-portfolio/src/components/sections/Skills.tsx): Category-based skill grid with technology icons and proficiency badges.

#### UI, Feature & Effect Components (`src/components/ui/` primitives, `features/` widgets, `effects/` cursor effects)
* [`Chatbot.tsx`](file:///e:/my-portfolio/src/components/chatbot/Chatbot.tsx): Portfolio assistant widget with the human avatar (`src/components/chatbot/`), Claude-style chat window, emotions and optional sounds. Answers come from `/api/chat` (see Core Subsystem 4).
* [`CommandPalette.tsx`](file:///e:/my-portfolio/src/components/features/CommandPalette.tsx): Global `Cmd+K` / `Ctrl+K` spotlight modal search for instant page navigation and blog search.
* [`ContentProtection.tsx`](file:///e:/my-portfolio/src/components/features/ContentProtection.tsx): Anti-theft module disabling context menu, text selection, image drag, and devtools shortcut keys.
* [`PushNotificationButton.tsx`](file:///e:/my-portfolio/src/components/features/PushNotificationButton.tsx): "Get Notified" button (icon-only on mobile). Registers `public/push-sw.js`, handles permission/iOS/unsupported cases with specific messages, and saves the subscription.
* [`CursorTrail.tsx`](file:///e:/my-portfolio/src/components/effects/CursorTrail.tsx) / [`GhostCursor.tsx`](file:///e:/my-portfolio/src/components/effects/GhostCursor.tsx): Theme-aware Three.js smoke trail following the pointer site-wide. Bloom is intentionally disabled (it forced full-viewport alpha and broke page rendering).
* [`SkillKeyboard.tsx`](file:///e:/my-portfolio/src/components/features/SkillKeyboard.tsx): Interactive virtual keyboard where pressing physical or on-screen keys triggers skill highlights.
* [`Toast.tsx`](file:///e:/my-portfolio/src/components/ui/Toast.tsx): Lightweight toast notification component for alerts.

---

### Core Utilities & Libraries (`src/lib/`)

| File | Purpose & Logic |
| :--- | :--- |
| [`auth.ts`](file:///e:/my-portfolio/src/lib/auth.ts) | Helper function `isAuthenticated(req)` checking the `x-admin-secret` header against `process.env.ADMIN_SECRET`. |
| [`clientCache.ts`](file:///e:/my-portfolio/src/lib/clientCache.ts) | In-memory and session storage cache providing instant 0ms data access across in-tab page transitions without redundant network roundtrips. Resets automatically on new tabs or tab close. |
| [`publicData.ts`](file:///e:/my-portfolio/src/lib/server/publicData.ts) | Server-only `getHeroData()` (React `cache`) returning the same JSON shape as `/api/hero`. |
| [`revalidate.ts`](file:///e:/my-portfolio/src/lib/server/revalidate.ts) | `revalidatePublicPages()` — purges ISR-cached public pages and the `public-data` cache tag after CMS edits. |
| [`publicCache.ts`](file:///e:/my-portfolio/src/lib/server/publicCache.ts) | `cachedPublic(key, fn)` — `unstable_cache` wrapper for draft-free public DB reads (tag `public-data`). |
| [`topics.ts`](file:///e:/my-portfolio/src/lib/topics.ts) | Shared blog/project topic taxonomy (`TOPICS`) + helpers; public filter tabs only offer these. Admin picks them via `TopicChips`. |
| [`useIdleReady.ts`](file:///e:/my-portfolio/src/hooks/useIdleReady.ts) | `useIdleReady()` — true once the page has loaded and the browser is idle; gates heavy WebGL effects. |
| [`connectToDB.ts`](file:///e:/my-portfolio/src/lib/server/connectToDB.ts) | **Active Mongoose connector.** Configures Google/Cloudflare DNS servers, manages cached connection pool, and connects to the `portfolio` database. |
| [`db.ts`](file:///e:/my-portfolio/src/lib/db.ts) | Legacy database connection utility (kept for backward compatibility; prefer `connectToDB.ts`). |
| [`githubUpload.ts`](file:///e:/my-portfolio/src/lib/server/githubUpload.ts) | GitHub REST API integration for uploading binary files (`uploadToGithub`) and deleting files (`deleteFromGithub`). |
| [`markdownProcessor.ts`](file:///e:/my-portfolio/src/lib/server/markdownProcessor.ts) | Unified / Remark / Rehype pipeline converting raw markdown to sanitized HTML with KaTeX math and automatic heading IDs. |
| [`skillData.ts`](file:///e:/my-portfolio/src/lib/skillData.ts) | Master taxonomy of technical skills categorized into AI/ML, Backend, Databases, and DevOps with React Icons and brand colors. |
| [`utils.ts`](file:///e:/my-portfolio/src/lib/utils.ts) | `cn(...)` (`clsx` + `tailwind-merge`), `safeUrl()` (only http(s)/mailto/tel/relative links — use for every CMS link). |
| [`sessionKeys.ts`](file:///e:/my-portfolio/src/lib/sessionKeys.ts) | sessionStorage keys shared between routes (e.g. `TAILORED_JD_KEY`: /match → /resume/tailored). |
| [`models/Admin.ts`](file:///e:/my-portfolio/src/lib/models/Admin.ts) | Legacy/duplicate schema for Admin credentials. |
| [`models/Blog.ts`](file:///e:/my-portfolio/src/lib/models/Blog.ts) | Legacy/duplicate schema for Blog. |
| [`models/Project.ts`](file:///e:/my-portfolio/src/lib/models/Project.ts) | Legacy/duplicate schema for Project. |

---

### Data Models (`src/models/` & `src/lib/models/`)

> **IMPORTANT:** Always import active models from `@/models/*`. The models inside `src/lib/models/*` are legacy definitions.

| Model File | Collection | Fields & Schema Summary |
| :--- | :--- | :--- |
| [`About.ts`](file:///e:/my-portfolio/src/models/About.ts) | `abouts` | `title`, `bio`, `location`, `availability`, `skills`, `image`, `gDriveProfilePic`, `education[]`, `experience[]`, `certifications[]`. |
| [`Chatbot.ts`](file:///e:/my-portfolio/src/models/Chatbot.ts) | `chatbots` | `keywords` (string array of triggers), `answer` (bot response text). |
| [`Hero.ts`](file:///e:/my-portfolio/src/models/Hero.ts) | `heroes` | `badge`, `title`, `subtitle`, `profilePic`, `resumeUrl`, `gDriveProfilePic`, `gDriveResume`, `showAvailability`, `line1Bold`, `line1Accent`, `line2Bold`, `line2Accent`, `socialGithub`, `socialLinkedin`, `socialTwitter`, `socialEmail`, `techStack`, `stat1-3`, `portfolioLastUpdated`. |
| [`Post.ts`](file:///e:/my-portfolio/src/models/Post.ts) | `posts` | `title`, `slug` (unique), `excerpt`, `content`, `coverImage`, `gDriveImage`, `category`, `tags[]`, `published`, `readTime`, `views`, `relatedProject`. |
| [`Project.ts`](file:///e:/my-portfolio/src/models/Project.ts) | `projects` | `title`, `slug` (unique), `description`, `image`, `gDriveImage`, `tags[]`, `githubLink`, `liveLink`, `appLink`, `role`, `status`, `frameStyle`, `featured`, `publishDate`, `relatedBlog`. |
| [`Subscription.ts`](file:///e:/my-portfolio/src/models/Subscription.ts) | `subscriptions` | `endpoint` (unique push service URL), `keys: { p256dh, auth }`. |
| [`Testimonial.ts`](file:///e:/my-portfolio/src/models/Testimonial.ts) | `testimonials` | `name`, `role`, `company`, `relationship`, `quote`, `avatarUrl`, `linkedinUrl`, `published`, `order`. |
| [`Contact.ts`](file:///e:/my-portfolio/src/models/Contact.ts) | `contacts` | Visitor messages from `/api/contact`: `name`, `email`, `message`, `read`, timestamps. |
| [`PageVisit.ts`](file:///e:/my-portfolio/src/models/PageVisit.ts) | `pagevisits` | `sessionId`, `path`, `referrerPath` (null = entry page), timestamps. Auto-expires after 180 days (TTL on `createdAt`; `ensurePageVisitRetention()` migrates the old plain index). |

---


## Technical Pitfalls & Agent Gotchas

1. **Duplicate Models Trap:**
   - Do **NOT** use `src/lib/models/Blog.ts` or `src/lib/models/Project.ts`.
   - Always use `src/models/Post.ts` for blogs and `src/models/Project.ts` for projects.
2. **Middleware API Whitelist:**
   - If you create a new public API endpoint that accepts `POST`, `PUT`, or `DELETE` requests from non-admin users (e.g., a newsletter or feedback form), you **MUST** add its path to `publicApiRoutes` in `src/middleware.ts`. Otherwise, the middleware will reject it with a 401 Unauthorized status.
3. **PWA Build Manifests Collision:**
   - `next-pwa` must never cache Next.js build manifests. Keep `buildExcludes: [/middleware-manifest\.json$/, /app-build-manifest\.json$/]` in `next.config.js`.
4. **Google Drive URLs:**
   - Direct `drive.google.com/uc?export=view` links are throttled or blocked by Google. Always format them to `thumbnail?id=...` or `lh3.googleusercontent.com` using the helper in API routes.
5. **DOMPurify / ESM Crash:**
   - Do not reintroduce `isomorphic-dompurify` directly in client components; it causes server-side rendering crashes in Vercel Node 18/20 environments. Use the unified pipeline or lightweight regex sanitizers.
6. **Server-only modules:**
   - Server modules in `src/lib/server/` (DB, content pipeline, chat/job engines, MCP, audit, caches, visibility, OpenAPI) start with `import "server-only";`, so importing one from a `"use client"` component fails the build instead of shipping server code to the browser. Add it to any new server module.
   - Exceptions: `adminAuth.ts` and `rateLimit.ts` are imported by Edge middleware, so they stay unguarded; `utils.ts`, `driveMedia.ts`, `clientCache.ts`, `sessionKeys.ts`, `topics.ts`, `skillData.ts`, `semanticSearch.ts` are shared with the browser.

---

## Change Log

| Date & time (IST) | Change |
| :--- | :--- |
| 2026-12-24 | 22 bug fixes (`fix/data-and-server`, `fix/screens`): drafts hidden whatever the capitals; hero text keeps `&`/`<`; blank required fields rejected (400); 404 for missing deletes; read time counts visible words (`lib/content.ts`); GitHub feed text in `lib/server/githubActivity.ts`; insights returns `offTopicCount` and matches its chart; admin lists show load errors; dialog swipes, theme, search, links, photo fallback, sitemap and Ctrl+K fixes. Browser tests: `tests/e2e/` (Playwright, `npm run test:e2e`, throwaway database), also in CI. |
| 2026-12-24 | CI: `.github/workflows/tests.yml` runs `tsc --noEmit` and `npm test` on every push (Node 22, in-memory MongoDB cached, no secrets needed). |
| 2026-12-24 | Automated tests (Vitest): `tests/unit/` (auth tokens, rate limit, input safety, Drive links, content sanitiser, middleware, chatbot questions) and `tests/integration/` (API route handlers against a throwaway in-memory MongoDB; GitHub uploads and Next cache mocked). `npm test`, `test:unit`, `test:integration`, `test:coverage`, `test:chatbot`. Replaces `scripts/test-chatbot.js`. |
| 2026-12-24 (chatbot) | Portfolio-only scope with polite refusals, typo / two-question / follow-up handling, off-topic list in Insights, `test:chatbot`, SVG logo instead of the face image. |
| 2026-12-24 (later) | Audit fixes, one `fix/*` branch each: admin editors show a load error instead of an empty form; theme colours have RGB channel variables so opacity classes work; About copies the Contact email; project covers fall back to Drive; blog SEO fields saved and used; page titles no longer repeat the name; phone overlaps (project back link, swipe hint); job match ignores ordinary words; chatbot skill matching, denials, intent routing and text cleanup. |
| 2026-12-24 | Bug fixes (each on its own `fix/*` branch): home swipes/arrows no longer also change route; home slide + scroll restore after reload; only Drive links rewritten to Drive thumbnails; old GitHub assets deleted after the DB save; failed uploads return 502; page navigation ignores modified arrows and sideways-scrolling swipes; MCP tools error on missing projects/posts. |
| 2026-12-17 | Dead-code cleanup: removed 10 unused npm packages (`@ducanh2912/next-pwa`, `bcryptjs`, `jose`, `date-fns`, `react-markdown`, `remark-breaks`, `react-quill`, `react-syntax-highlighter` + types); removed unused `formatDate`, `hasTopic`, `resumeLink`/`resumeUrl` and the no-op `dynamic` export in `HomeClient`. `chatEngine` now uses the shared `isPublicProject`/`isPublicPost` from `visibility` (exact `"Draft"` status, same as the site), not its own looser copy. Dropped `export` from 22 declarations only used in their own file, and merged the duplicate `getCleanImageUrl` (ProjectsClient + ProjectDetailsClient) into `projectImageUrl` in `driveMedia`. |
| 2026-12-16 | Folder-structure pass: `components/ui/` split into `ui/` (primitives), `features/` (CommandPalette, ContentProtection, PushNotificationButton, SkillKeyboard) and `effects/` (CursorTrail, GhostCursor); the 14 `server-only` modules moved to `src/lib/server/`; `useIdleReady` moved to `src/hooks/`; non-agent docs (RULES, PROJECT_DOCUMENTATION, STANDOUT_FEATURES, AI_CONTENT_PROMPT) moved to `docs/`. Agent-loaded files (README, CLAUDE, AGENTS, GEMINI, CODEBASE_MAP) stay in the root. Removed unused `ui/Button.tsx` (no importers). |
| 2026-12-16 | Bug-fix pass (each on its own `fix/*` branch, merged): chatbot quickReplies/links persisted; blog `featured`; partial PUT `/api/blog/[id]`; clearable CMS fields; GitHub asset cleanup; login lockout; shared chat limiter; no internal error leaks; résumé trigger matches "résumé"; sanitized client fallbacks (`?render=1`); MCP relatedBlog ids + sanitized/validated writes; analytics admin check + cap; views on published posts only; PageVisit 180-day TTL; sanitizer fixes (style breakout, SVG SMIL), `SafeEmbed` + `sanitizeHeroHtml` for raw HTML fields; CSP frame-src https: for demos; per-call public MCP quota; `/resume` serves the live résumé. Removed unused files: 9 components, `lib/sanitize.ts`, `src/types/`, duplicate `postcss.config.mjs`, empty `public/resume.pdf`, unreferenced `public/images`, `public/sounds`, `public/uploads`. |
| 2026-10-29 00:14 | Project page overlaps: floating title bar moved from `top-16` (under the ~90px navbar) to `top-[84px] sm:top-[92px]`; sidebar `sticky top-40` capped at `max-h-[calc(100dvh-11rem)]` with internal scroll so it no longer slides under the navbar. Added portfolio itself as a project (`/projects/nilay-naha-portfolio`, CMS data). Verified: `tsc`. |
| 2026-10-29 00:05 | Topic filter bars scroll: new [`ScrollRow`](file:///e:/my-portfolio/src/components/ui/ScrollRow.tsx) (left/right arrow buttons + edge fades only when overflowing, wheel→horizontal, active pill kept in view via `data-active`) used on Blog and Projects; blog bar was clipped after "Backend & APIs" because the flex child couldn't shrink. Verified: `tsc`. |
| 2026-10-28 23:59 | Topic filters: shared taxonomy [`src/lib/topics.ts`](file:///e:/my-portfolio/src/lib/topics.ts) (`TOPICS`, `topicsOf`, `topicCounts`, `hasTopic`) — 7 topics stored as leading tags. Blog/Projects filter tabs now list only topics in use, with counts (was: first 6 raw tags, each matching one item). Admin blog + project editors get one-click `TopicChips`. All posts/projects tagged with 1–3 topics. Verified: `tsc`. |
| 2026-10-28 23:54 | Reading layout: blog article container `max-w-4xl` → `lg:max-w-[1120px]` (reading column was ~470px beside the TOC; now ~680–720px), title/excerpt capped; project article column capped at 760px (`lg:grid-cols-[minmax(0,760px)_320px]`), 16px body text on mobile; `.blog-content` lists no longer double-indented (removed `ml-6`). Verified: `tsc`. |
| 2026-10-28 23:51 | Content (CMS data, no code): rewrote 6 older blog posts and 5 project write-ups into native format — removed per-article `<style>` blocks/`portfolio-post` wrappers that broke dark mode, Markdown `##` headings (TOC works), design classes; filled empty project case-study fields (problem/approach/results/metrics) from existing text only; PyPass placeholder `#` links → real GitHub/release URLs. Facts unchanged; pre-rewrite JSON backup kept locally. |
| 2026-10-28 23:44 | Fix: `Post` schema lacked `publishDate`, so Mongoose dropped it on create and new posts sorted last — added (`default: Date.now`). New `ChunkErrorReload` provider (root layout) reloads once on `ChunkLoadError` when a tab/PWA cache holds HTML from a previous deploy (30 s sessionStorage guard; no reload if storage is blocked). Published blog post "How I Built My Portfolio…". Verified: `tsc`. |
| 2026-10-28 23:37 | Fix: Admin → Blog "Publishing State" never saved — `POST`/`PUT /api/blog` ignored `published` and `tags`, so every admin-created post stayed a draft. Both now persist them (`parseTags`). Verified: `tsc`. |
| 2026-10-28 23:31 | Chatbot mascot is now a single static image (`MASCOT_IMAGE`); removed the 3D GLB, MascotScene, MascotFallback, expression renders, `preloadMascot`, `public/models/` and `MASCOT_PIPELINE.md` — faster loads in all browsers. Verified: `tsc`. |
| 2026-10-28 23:20 | Chatbot: Claude-style spinner verbs — `SPINNER_VERBS` + `SpinnerVerb` in `Chatbot.tsx` rotate playful loading words ("Pondering…", "Rummaging through projects…") beside the typing dots while waiting (random start, ~1.4 s rotation, crossfade off under reduced motion). Verified: `tsc`. |
| 2026-10-28 23:05 | Chatbot fixes: "tell me about him" / "quick overview" now map to the summary intent; résumé request waits for hero data and falls back to `/resume/tailored` when no PDF is uploaded; mascot 3D only for animated ≥40 px instances + `webglcontextlost` → 2D fallback (fixes broken-image icons on mobile); chat panel is a full-screen sheet on phones/short screens, floating on `float` screens (≥640 px wide and ≥600 px tall), larger on `2xl` and `tv` (≥2400 px) — new Tailwind screens. Verified: `tsc`, `next build`, live answers via `next start`. |
| 2026-10-28 22:54 | Performance: public API reads cached in the Next data cache (`publicCache.ts`, tag purged by `revalidatePublicPages`), blog list drops article bodies, three.js effects deferred to idle (`useIdleReady.ts`), cursor trail off on touch devices. Verified: `tsc`, `next build`. |
| 2026-10-22 11:44 | Security upgrade: Next.js 14.1.0 → 14.2.35 (+ eslint-config-next), closing CVE-2025-29927 middleware bypass and other 14.1 advisories. Verified: build, all routes 200, bypass header still redirects, unauthenticated writes 401. |
| 2026-10-22 11:38 | Fix grey 3D mascot: CSP connect-src now allows blob:/data: (GLTFLoader fetches embedded textures via blob URLs); MascotScene forces sRGB map, matte material and subtle emissive from the texture. **Rule: any new client-side loader using blob:/data: URLs needs the CSP updated.** |
| 2026-10-22 11:33 | Real 3D mascot GLB (TRELLIS image-to-3D, rotated to face +Z, JPEG texture + meshopt, 266 KB) in public/models; MascotScene frames busts whole, turns unrigged models toward the pointer with breathing/expression gestures, forces matte materials; home hero "Check job fit" button → /match. |
| 2026-10-22 11:23 | STANDOUT_FEATURES.md: portfolio rating (8.5/10 with breakdown), 15 round-2 feature ideas, restored the corrupted ideas table and Setup Checklist heading. |
| 2026-10-22 11:17 | Mascot re-cut as transparent figures (no blue tile, disc or glow); launcher backdrop removed; regeneration steps in MASCOT_PIPELINE.md. |
| 2026-10-22 10:54 | Chatbot mascot from the owner's reference sheet (dark/light icons + 5 expressions), GLB-ready ChatbotMascot component, MASCOT_PIPELINE.md for creating the real 3D model for free; procedural head removed. |
| 2026-10-22 10:42 | OpenAPI 3.1 spec + themed Swagger UI at /api-docs; Home tech marquee uses the shared logo SkillPicker; skill catalog researched and expanded 172 → 286. |
| 2026-10-22 10:34 | Security hardening (signed sessions, login throttle, rate limits everywhere, CSRF same-origin, CSP + headers, Mongo sanitising, audit log), drafts hidden site-wide, content protection on, chat insights, GitHub activity, book-a-call, interactive demos, Claude-style chat UI with procedural 3D avatar, 15 duplicate/unused files removed. |
| 2026-10-22 10:21 | Rich HTML/CSS content + Drive image/GIF/video embeds everywhere (AI_CONTENT_PROMPT.md), admin always light, separate Home/About media with GIF/video, Drive URL fixes (incl. blog API), automatic deploy-time "Last updated", setup checklist in STANDOUT_FEATURES.md. |
| 2026-10-22 10:11 | Public read-only MCP, job match, tailored résumé, on-device smart search, /ai page, chatbot voice + 9 languages, realistic 3D avatar, project case studies & evals, education photo/location/LinkedIn, 172-skill catalog, auto-scrolling hero tech marquee with admin speed, hero responsive fix. |
| 2026-10-22 09:50 | Admin MCP server (`/api/mcp`); AI-crawler rules in robots.txt; Instagram social link; 3D-style chatbot avatar; chatbot auto-navigation and non-repeating follow-ups; home slider keeps section/scroll on reload; ghost cursor moved behind content (z-index -1); urgent-contact copy (email/LinkedIn) replaces the 24 h reply promise; admin pages network-only in the service worker; client cache 60 s expiry. |
| 2026-10-22 03:27 | Social preview image fix, Person JSON-LD, `/llms.txt`. |
| 2026-10-22 03:21 | Human avatar assistant with emotions, sounds and Claude-style chat UI. |
| 2026-10-22 03:11 | Free chat engine answering from live portfolio content. |
| 2026-10-22 03:00 | Company logos and LinkedIn links for work experience. |
| 2026-10-22 02:53 | AI Tools & LLMs skill stack; icon contrast fixes. |
| 2026-10-22 02:46 | Push notification fixes, testimonials CMS, user-flow analytics, performance overhaul. |
| 2026-10-20 01:18 | In-memory routing, loading screens, responsive home layout. |
