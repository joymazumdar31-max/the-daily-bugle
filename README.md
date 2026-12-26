# THE DAILY BUGLE

> **"The World, Without the Noise."**

A modern, minimalist global news platform engineered as a digital broadsheet. Built with Next.js (App Router), React, TypeScript, and Tailwind CSS, **The Daily Bugle** aggregates verified live reporting across 25 editorial categories, provides a historical news archive spanning **January 1, 2000 to the present day**, and enriches articles with verified **Wikipedia-style contextual hyperlinks**.

---

## 1. Project Overview

Most modern news aggregators suffer from visual clutter, autoplay widgets, and low readability. **The Daily Bugle** applies classic newspaper hierarchy—deep navy mastheads (`#102A43`), crisp editorial rules (`#E2E8F0`), serif headlines (`Newsreader`), and readable sans-serif UI (`Inter`)—to a fast, modular full-stack web application.

Every headline, timestamp, and archive entry is sourced from real news publishers, open journalism APIs, or Wikimedia's public historical archives. **The platform never fabricates articles, publication dates, or historical records.**

---

## 2. Screenshots

After running the application locally (`npm run dev`), visit:

- **Homepage** (`/`): Breaking news strip, data-driven trending topics, lead story + supporting hierarchy, chronological Latest Wire, and 7 editorial category bands.
- **Categories Mega-Menu**: Hover/click **Categories** in the header to view all 25 sections organized across 5 editorial groups.
- **Historical Archive** (`/archive`): Year/Month/Calendar date picker (2000–present), Quick Access presets, Previous/Next day controls, and category filtering.
- **Article Reader** (`/article/[id]`): Distraction-free reading view with verified Wikipedia contextual hyperlinks, hover summaries, share tools, and related coverage.
- **Search** (`/search` or `Cmd/Ctrl+K`): Fast search with relevance/date sorting, category filtering, suggestions, and recent search history.

---

## 3. Main Features

- **Editorial Blue-and-White Design System**: Built on Deep Navy (`#102A43`), Professional Blue (`#2563EB`), Off-White (`#F8FAFC`), and Pure White (`#FFFFFF`) with optional Light/Dark mode and zero visual clutter.
- **25 Dedicated Category Pages**: Organized into 5 logical groups (*Global & Affairs*, *Business & Markets*, *Technology & Science*, *Culture & Entertainment*, *Sports & Living*).
- **Historical News Archive (Jan 1, 2000 → Dynamic Today)**:
  - Dynamic current date (never hardcoded).
  - Direct Year selector (2000–present), Month selector, interactive Calendar grid, Previous/Next Day navigation, and Quick Presets (*Today*, *Yesterday*, *Last 7 Days*, *Last 30 Days*).
  - Combined Date + Category filtering (e.g., `December 26, 2026 + Technology`).
  - Honest historical coverage disclosures when zero-key archives have limited coverage for a specific date/category.
- **Wikipedia-Style Contextual Hyperlinks**:
  - Automatically detects notable people, organizations, places, acronyms, and concepts.
  - Validates candidates in batch via the Wikipedia Action API, excluding missing or disambiguation pages.
  - Caps link density (max 1 link per entity, max 2 per paragraph, max 8 per article) and shows accessible hover/focus summary popovers.
- **Provider Abstraction Layer**:
  - Runs out-of-the-box with **zero API keys** (live RSS wire + Wikimedia Historical Archive).
  - Plug-and-play support for **The Guardian Open Platform** (1999–present full text), **New York Times Article Search API** (1851–present), **NewsAPI.org**, and **GDELT DOC 2.0**.
  - Cross-publisher deduplication via canonical URL and Jaccard headline similarity.
  - Server-side TTL LRU caching to respect upstream rate limits.

---

## 4. Technology Stack

| Layer | Technology | Rationale |
| --- | --- | --- |
| Framework | **Next.js 14 (App Router)** | Server-side rendering, API route handlers, SEO metadata, and zero-config routing |
| UI Library | **React 18 + TypeScript 5** | Strict type safety across normalized news models and API contracts |
| Styling | **Tailwind CSS 3** | Precision editorial spacing, custom color tokens, and dark mode without bloat |
| Typography | **Newsreader, Inter, IBM Plex Mono** | Loaded via `next/font/google` for zero layout shift |
| Icons | **Lucide React** | Minimal, consistent editorial iconography |
| Testing | **Vitest** | Fast unit testing for date bounds, deduplication, RSS parsing, and contextual linking |

---

## 5. Project Folder Structure

```text
the-daily-bugle/
├── .env.example                          # Environment variable template (no secrets)
├── next.config.mjs                       # Image optimization & security headers
├── tailwind.config.ts                    # Blue-and-white editorial design tokens
├── vitest.config.ts                      # Automated test configuration
└── src/
    ├── app/
    │   ├── layout.tsx                    # Root layout, Google fonts, Header, Footer
    │   ├── globals.css                   # Editorial rules, dark mode vars, link styles
    │   ├── page.tsx                      # Homepage front page
    │   ├── latest/page.tsx               # Chronological Latest News wire
    │   ├── category/[slug]/page.tsx      # Dedicated route for all 25 categories
    │   ├── article/[id]/page.tsx         # Article reader + Wikipedia contextual links
    │   ├── archive/page.tsx              # Historical Archive (2000–present)
    │   ├── search/page.tsx               # Full search & filtering page
    │   ├── about/page.tsx                # About page + live provider status table
    │   ├── legal/[slug]/page.tsx         # Editorial Policy, Sources, Privacy, Terms, Contact
    │   └── api/
    │       ├── news/route.ts             # GET /api/news
    │       ├── news/[id]/route.ts        # GET /api/news/[id]
    │       ├── archive/route.ts          # GET /api/archive
    │       ├── search/route.ts           # GET /api/search
    │       ├── wiki-links/route.ts       # POST /api/wiki-links
    │       └── health/route.ts           # GET /api/health
    ├── config/
    │   ├── categories.ts                 # All 25 categories + 5 groups + feed mappings
    │   └── site.ts                       # Brand identity & navigation links
    ├── types/
    │   ├── news.ts                       # Normalized Article & API response types
    │   └── wiki.ts                       # Contextual hyperlink types
    ├── lib/
    │   ├── cache.ts                      # Server-side TTL LRU cache
    │   ├── date.ts                       # Dynamic date & archive bounds (2000–today)
    │   ├── deduplicate.ts                # Cross-publisher Jaccard deduplication
    │   ├── article-store.ts              # Deterministic article IDs & server store
    │   ├── wiki-linker.ts                # Entity extraction & Wikipedia API verifier
    │   └── providers/                    # Swappable NewsProvider abstraction layer
    │       ├── types.ts
    │       ├── rss-provider.ts
    │       ├── guardian-provider.ts
    │       ├── nyt-provider.ts
    │       ├── newsapi-provider.ts
    │       ├── gdelt-provider.ts
    │       ├── wiki-archive-provider.ts
    │       └── index.ts
    ├── hooks/
    │   ├── useRecentSearches.ts
    │   └── useTheme.ts
    ├── components/
    │   ├── layout/                       # Header, CategoryMegaMenu, Footer, Breadcrumbs, BackToTop
    │   ├── news/                         # BreakingNewsBar, LeadStoryCard, ArticleCard, CategorySection, TrendingTopics
    │   ├── article/                      # ArticleReader, WikiLinkPopover, ShareBar
    │   ├── archive/                      # ArchiveExplorer, ArchiveDatePicker
    │   ├── search/                       # SearchInterface, HeaderSearchModal
    │   └── ui/                           # Skeletons, ThemeToggle
    └── __tests__/                        # Vitest unit test suites
```

---

## 6. Installation Instructions

```bash
# 1. Unzip or clone the project directory
cd the-daily-bugle

# 2. Install dependencies
npm install

# 3. Create your local environment file
cp .env.example .env.local

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The site works immediately with live news and historical archives even before adding optional API keys.

---

## 7. Prerequisites

- **Node.js**: `v18.18+` or `v20+` (LTS recommended)
- **npm**: `v9+`
- Active internet connection to fetch live RSS wires, news APIs, and Wikimedia endpoints.

---

## 8. Environment Variable Configuration

All keys live strictly in server-side environment variables (never exposed to the client bundle, except `NEXT_PUBLIC_SITE_URL`).

| Variable | Required? | Purpose |
| --- | --- | --- |
| `GUARDIAN_API_KEY` | Optional (Recommended) | Unlocks full-text articles and daily archives back to **1999** |
| `NYT_API_KEY` | Optional | Adds New York Times historical archive metadata back to **1851** |
| `NEWSAPI_KEY` | Optional | Adds NewsAPI.org headlines (free tier is localhost/dev-only) |
| `ENABLE_GDELT` | Optional (`false`) | Enables GDELT DOC 2.0 global index (rate-limited to 1 req / 5s) |
| `WIKI_USER_AGENT` | Recommended | Identifies your app per Wikimedia's User-Agent policy |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical base URL for share links |

---

## 9. API Setup Instructions

1. **The Guardian Open Platform (Recommended for 2000–Present Full-Text Archive)**:
   - Register for a free developer key at [https://open-platform.theguardian.com/access/](https://open-platform.theguardian.com/access/).
   - Paste your key into `GUARDIAN_API_KEY` in `.env.local` and restart `npm run dev`.
2. **The New York Times Developer Portal (Optional)**:
   - Register at [https://developer.nytimes.com/](https://developer.nytimes.com/), create an app, enable **Article Search API**, and copy the key into `NYT_API_KEY`.
3. **Wikipedia & Publisher RSS Feeds**:
   - No API key required. Set `WIKI_USER_AGENT` with your project contact info to comply with Wikimedia's 200 req/min polite access tier.

---

## 10. Database Setup

No external database is required to run The Daily Bugle. The server uses an in-memory TTL LRU cache (`src/lib/cache.ts`) and article store (`src/lib/article-store.ts`) to keep latency low and avoid unnecessary external API calls. For high-traffic multi-instance production deployments, replace the in-memory cache with Redis or PostgreSQL behind the same `src/lib/cache.ts` interface.

---

## 11. Development Commands

```bash
npm run dev        # Start local development server on http://localhost:3000
npm run typecheck  # Run strict TypeScript type checking
npm run lint       # Run ESLint checks
npm test           # Run Vitest automated test suite
```

---

## 12. Production Build Instructions

```bash
npm run build      # Compile optimized production bundle
npm run start      # Serve production build on http://localhost:3000
```

---

## 13. Deployment Instructions

### Deploying to Vercel (Recommended)
1. Push the repository to GitHub (confirm `.env.local` is ignored by `.gitignore`).
2. Import the repository in [Vercel](https://vercel.com/).
3. Add your environment variables (`GUARDIAN_API_KEY`, `NYT_API_KEY`, `WIKI_USER_AGENT`, `NEXT_PUBLIC_SITE_URL`) in **Project Settings → Environment Variables**.
4. Deploy. Next.js App Router API routes and SSR pages work natively with zero extra configuration.

---

## 14. API Limitations

- **The Guardian Open Platform**: Free developer keys are for non-commercial/open-source projects; commercial monetization requires a Guardian Commercial Tier license. Note that The Guardian's legacy `api-key=test` endpoint is no longer open without a registered key.
- **NewsAPI.org**: Free Developer plan is restricted to localhost/development only, enforces a 24-hour publication delay, limits search to 30 days, and truncates article text. Production use requires a paid Business plan.
- **GDELT DOC 2.0**: Free and unrestricted for commercial/academic use with attribution, but enforces a strict ~1 request per 5 seconds rate limit and covers a rolling 3–12 month window in DOC 2.0.
- **Wikimedia Historical Archive (Zero-Key Fallback)**: Covers 2006–present via daily `Portal:Current_events` digests and 2000–2005 via `On This Day` records. It does not index every niche category on every historical date; adding a free `GUARDIAN_API_KEY` or `NYT_API_KEY` fills that gap.

---

## 15. Known Limitations

- **In-Memory Article Store**: Because articles are cached in server memory without a persistent database, restarting the server clears older RSS article IDs until homepage/category feeds warm the cache again.
- **RSS Full-Text Limits**: Publishers such as BBC News and The Hindu distribute summaries/excerpts via RSS rather than full article text; The Daily Bugle clearly attributes the source and provides a direct link to the original article.

---

## 16. Future Improvements

- Persistent PostgreSQL/Redis storage for bookmarked articles, historical caching, and full-text indexing.
- User reading lists / saved stories synced via optional authentication.
- Automated Playwright end-to-end visual regression tests across desktop and mobile breakpoints.
- Multi-language edition switcher leveraging GDELT translingual indexing and regional newsrooms.
