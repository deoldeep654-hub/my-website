# Implementation Plan — New Political Era

**Brand:** New Political Era  
**Tagline:** *Independent Analysis. Fearless Voices.*  
**Goal:** A complete, production-ready, database-driven English political blog and news portal with dynamic publishing, strict 4-category routing, interactive polls, reader comments, citizen issue submissions, and a password-protected Admin Dashboard.

---

## 1. Architecture & Tech Stack

- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS with custom editorial design tokens (`#FFFFFF` canvas, `#0F172A` editorial navy, `#8B1111` crimson accent, `#E2E8F0` slate borders, `#1E293B` charcoal body text)
- **Typography:** Google Fonts `Merriweather` (bold serif for logo & headlines) and `Inter` (sans-serif for navigation, metadata, and 17px–18px body copy with `1.75` line-height)
- **Database:** Local persistent SQLite (`data/new_political_era.db`) using Node's native SQLite driver (`node:sqlite` `DatabaseSync` / `better-sqlite3` fallback) with automatic schema initialization and idempotent seed data (10 English political/editorial articles across all 4 categories + initial Weekly Poll).
- **Media Storage:** Local image upload endpoint (`/api/upload`) saving files to `public/uploads/` plus full support for external image URLs.
- **Authentication:** Cookie-based signed session token (`HttpOnly`, `SameSite=Lax`) for `/admin` and protected admin API routes.

---

## 2. Database Schema (SQLite)

### `articles`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | Unique article ID |
| `title` | TEXT NOT NULL | Article headline |
| `slug` | TEXT NOT NULL UNIQUE | SEO-friendly URL slug |
| `category` | TEXT NOT NULL | Strict enum: `Political Issues`, `Social Issues`, `Election Issues`, `Public Issues` |
| `category_slug` | TEXT NOT NULL | `political-issues`, `social-issues`, `election-issues`, `public-issues` |
| `author` | TEXT NOT NULL | Author name |
| `excerpt` | TEXT NOT NULL | 2-line summary |
| `content` | TEXT NOT NULL | Markdown / rich formatted article body |
| `featured_image` | TEXT NOT NULL | Local `/uploads/...` path or URL |
| `is_pinned` | INTEGER NOT NULL DEFAULT 0 | `1` = pinned to Hero slot |
| `status` | TEXT NOT NULL DEFAULT 'published' | `'published'` or `'draft'` |
| `views` | INTEGER NOT NULL DEFAULT 0 | Incremented on article view for "Most Read" |
| `created_at` | TEXT NOT NULL | ISO timestamp |
| `updated_at` | TEXT NOT NULL | ISO timestamp |

### `comments`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | Comment ID |
| `article_id` | INTEGER NOT NULL | FK -> `articles.id` (ON DELETE CASCADE) |
| `author_name` | TEXT NOT NULL | Reader name |
| `content` | TEXT NOT NULL | Comment body |
| `created_at` | TEXT NOT NULL | ISO timestamp |

### `polls` & `poll_options`
- **`polls`**: `id`, `question`, `is_active`, `created_at`
- **`poll_options`**: `id`, `poll_id` (FK -> `polls.id`), `label`, `votes` (INTEGER DEFAULT 0)

### `citizen_issues`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | INTEGER PRIMARY KEY AUTOINCREMENT | Submission ID |
| `name` | TEXT NOT NULL | Submitter name |
| `contact` | TEXT NOT NULL | Email or phone |
| `city_region` | TEXT NOT NULL | City / Region |
| `category` | TEXT NOT NULL | One of the 4 strict categories |
| `headline` | TEXT NOT NULL | Issue headline |
| `details` | TEXT NOT NULL | Detailed description |
| `is_confidential` | INTEGER NOT NULL DEFAULT 0 | `1` = keep identity confidential |
| `status` | TEXT NOT NULL DEFAULT 'pending' | `'pending'`, `'reviewed'`, `'converted'` |
| `created_at` | TEXT NOT NULL | ISO timestamp |

### `subscribers`
- **`subscribers`**: `id`, `email` (UNIQUE), `created_at`

---

## 3. Application Routes

### Public Pages
- `/` — **Homepage**:
  - Hero Magazine Grid (60/40 split): Pinned or newest published article on left; next 3 latest articles stacked on right.
  - Latest Articles + Sidebar (70/30 split): 2-column article grid with "Load More" pagination; Sidebar with Most Read (Top 5 by views), interactive Weekly Political Poll, and Reader Alert Signup.
  - Category Highlights: Horizontal 3-card preview strips for each of the 4 categories with "View All" links.
- `/category/[slug]` — **Category Pages** (`political-issues`, `social-issues`, `election-issues`, `public-issues`): Styled header, strict category filtering, Newest / Most Read sorting.
- `/article/[slug]` — **Single Article Page**: Breadcrumb, crimson badge, headline, author, date, estimated read time, 16:9 featured image, formatted content, social share buttons (WhatsApp, X, Facebook, Copy Link), related articles, and functional reader comments.
- `/submit-issue` — **Submit Your Issue Page**: Validated 2-column citizen issue form (stores in SQLite + secondary "Send via WhatsApp" button) and Submission Guidelines / Privacy Protection cards.
- `/about`, `/editorial-policy`, `/disclaimer`, `/privacy-policy` — **Info & Legal Pages**.

### Admin Route
- `/admin` — **Admin Dashboard** (Password-protected):
  - **Write & Publish Article**: Title, auto-generated editable slug, strict 4-category dropdown, Author, Excerpt, Markdown/Rich Text editor, Local Image Upload or URL, Pin to Hero toggle, Publish/Draft controls.
  - **Manage Articles**: Filter by category/status, Edit, Delete, Live Preview.
  - **Submissions Inbox**: Review citizen issues, mark as reviewed, or convert into a draft article.
  - **Poll Manager**: Update Weekly Poll question and options.

### REST API Endpoints
- `GET /api/articles`, `POST /api/articles`
- `GET /api/articles/[id]`, `PATCH /api/articles/[id]`, `DELETE /api/articles/[id]`
- `GET /api/search?q=...`
- `GET /api/comments?articleId=...`, `POST /api/comments`
- `GET /api/poll`, `PUT /api/poll` (admin), `POST /api/poll/vote`
- `GET /api/issues` (admin), `POST /api/issues`, `PATCH /api/issues/[id]` (admin)
- `POST /api/upload` (admin local image upload)
- `POST /api/newsletter`
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session`
