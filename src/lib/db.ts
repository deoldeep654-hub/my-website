import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { seedDatabase } from "./seed";

export interface Article {
  id: number;
  title: string;
  slug: string;
  category: "Political Issues" | "Social Issues" | "Election Issues" | "Public Issues";
  category_slug: "political-issues" | "social-issues" | "election-issues" | "public-issues";
  author: string;
  excerpt: string;
  content: string;
  featured_image: string;
  is_pinned: number;
  status: "published" | "draft";
  views: number;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: number;
  article_id: number;
  author_name: string;
  content: string;
  created_at: string;
}

export interface PollOption {
  id: number;
  poll_id: number;
  label: string;
  votes: number;
}

export interface PollWithOptions {
  id: number;
  question: string;
  is_active: number;
  created_at: string;
  options: PollOption[];
  totalVotes: number;
}

export interface CitizenIssue {
  id: number;
  name: string;
  contact: string;
  city_region: string;
  category: string;
  headline: string;
  details: string;
  is_confidential: number;
  status: "pending" | "reviewed" | "converted";
  created_at: string;
}

declare global {
  // eslint-disable-next-line no-var
  var __npeDb: Database.Database | undefined;
}

function initDb(): Database.Database {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, "new_political_era.db");
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      author TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      featured_image TEXT NOT NULL,
      is_pinned INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      views INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_articles_status_created ON articles(status, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_category_slug ON articles(category_slug, status, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER NOT NULL,
      author_name TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS polls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS poll_options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      poll_id INTEGER NOT NULL,
      label TEXT NOT NULL,
      votes INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS citizen_issues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      contact TEXT NOT NULL,
      city_region TEXT NOT NULL,
      category TEXT NOT NULL,
      headline TEXT NOT NULL,
      details TEXT NOT NULL,
      is_confidential INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  seedDatabase(db);
  return db;
}

export function getDb(): Database.Database {
  if (!global.__npeDb) {
    global.__npeDb = initDb();
  }
  return global.__npeDb;
}

export function getHomepageData() {
  const db = getDb();
  // Pinned article first, then newest published articles
  const allPublished = db
    .prepare(
      `SELECT * FROM articles WHERE status = 'published' ORDER BY is_pinned DESC, created_at DESC, id DESC`
    )
    .all() as Article[];

  const heroArticle = allPublished[0] ?? null;
  const secondaryHero = allPublished.slice(1, 4);
  const feedArticles = allPublished.slice(4);

  const mostRead = db
    .prepare(
      `SELECT * FROM articles WHERE status = 'published' ORDER BY views DESC, created_at DESC LIMIT 5`
    )
    .all() as Article[];

  const categorySlugs = [
    "political-issues",
    "social-issues",
    "election-issues",
    "public-issues",
  ] as const;

  const categoryHighlights: Record<string, Article[]> = {};
  const stmtCat = db.prepare(
    `SELECT * FROM articles WHERE status = 'published' AND category_slug = ? ORDER BY created_at DESC, id DESC LIMIT 3`
  );
  for (const slug of categorySlugs) {
    categoryHighlights[slug] = stmtCat.all(slug) as Article[];
  }

  return {
    heroArticle,
    secondaryHero,
    feedArticles,
    mostRead,
    categoryHighlights,
  };
}

export function getPublishedArticlesByCategory(
  categorySlug: string,
  sort: "newest" | "most-read" = "newest"
): Article[] {
  const db = getDb();
  const orderBy =
    sort === "most-read"
      ? "views DESC, created_at DESC, id DESC"
      : "created_at DESC, id DESC";
  return db
    .prepare(
      `SELECT * FROM articles WHERE status = 'published' AND category_slug = ? ORDER BY ${orderBy}`
    )
    .all(categorySlug) as Article[];
}

export function getArticleBySlug(slug: string, includeDrafts = false): Article | null {
  const db = getDb();
  const sql = includeDrafts
    ? "SELECT * FROM articles WHERE slug = ?"
    : "SELECT * FROM articles WHERE slug = ? AND status = 'published'";
  const row = db.prepare(sql).get(slug) as Article | undefined;
  return row ?? null;
}

export function incrementArticleViews(id: number): void {
  const db = getDb();
  db.prepare("UPDATE articles SET views = views + 1 WHERE id = ?").run(id);
}

export function getRelatedArticles(categorySlug: string, excludeId: number): Article[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT * FROM articles WHERE status = 'published' AND category_slug = ? AND id != ? ORDER BY created_at DESC LIMIT 3`
    )
    .all(categorySlug, excludeId) as Article[];
}

export function getCommentsByArticleId(articleId: number): Comment[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM comments WHERE article_id = ? ORDER BY created_at DESC, id DESC")
    .all(articleId) as Comment[];
}

export function getActivePoll(): PollWithOptions | null {
  const db = getDb();
  const poll = db
    .prepare("SELECT * FROM polls WHERE is_active = 1 ORDER BY id DESC LIMIT 1")
    .get() as { id: number; question: string; is_active: number; created_at: string } | undefined;

  if (!poll) return null;

  const options = db
    .prepare("SELECT * FROM poll_options WHERE poll_id = ? ORDER BY id ASC")
    .all(poll.id) as PollOption[];

  const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);
  return {
    ...poll,
    options,
    totalVotes,
  };
}
