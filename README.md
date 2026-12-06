# New Political Era

**Tagline:** *Independent Analysis. Fearless Voices.*

A full-stack, database-driven English political blog and news portal built with **Next.js (App Router)**, **Tailwind CSS**, and **SQLite (`better-sqlite3`)**.

---

## Features

- **Dynamic Publishing & Strict 4-Category Routing:** Articles published in the Admin Dashboard immediately appear live on the Homepage (as the Hero or in Latest Articles) and exclusively under their assigned category (`/category/political-issues`, `/category/social-issues`, `/category/election-issues`, `/category/public-issues`).
- **Editorial Magazine Layout:** 60/40 Hero Grid, 70/30 Latest Articles + Sidebar (Top 5 Most Read, Interactive Weekly Political Poll, Reader Alert Signup), and 4 Category Highlight strips.
- **Single Article Experience:** SEO-friendly `/article/[slug]`, read time & view counter, Markdown rendering, one-click social share buttons (WhatsApp, X, Facebook, Copy Link), related articles, and persistent reader comments.
- **Citizen Issue Desk (`/submit-issue`):** Validated submission form saving directly to SQLite with confidential source protection and a secondary "Send via WhatsApp" option.
- **Password-Protected Admin Dashboard (`/admin`):**
  - Write & Publish Articles (local image upload or URL, auto-slug, Pin to Hero, Publish/Draft)
  - Manage Articles (filter by category/status, Edit, Delete, Live Preview)
  - Citizen Submissions Inbox (Mark Reviewed or Convert to Draft Article)
  - Weekly Poll Manager

---

## Setup & Local Launch

```bash
npm install
npm run build
npm run start
```

Or for development mode:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The SQLite database (`data/new_political_era.db`) is automatically initialized and seeded with 10 sample English articles across all 4 categories and an initial Weekly Political Poll on first request.

---

## Default Admin Credentials

- **Admin URL:** `/admin`
- **Username:** `admin`
- **Password:** `NewPoliticalEra@2026`

*(You can override these via environment variables `ADMIN_USER`, `ADMIN_PASS`, and `AUTH_SECRET`.)*
