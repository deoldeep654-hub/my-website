"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CATEGORY_NAMES, slugify } from "@/lib/categories";
import type { Article, CitizenIssue, PollWithOptions } from "@/lib/db";
import {
  BarChart3,
  CheckCircle,
  Edit3,
  ExternalLink,
  FileText,
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  PlusCircle,
  Trash2,
  Upload,
} from "lucide-react";

type AdminTab = "write" | "manage" | "inbox" | "poll" | "security";

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  // Login form
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>("write");
  const [articles, setArticles] = useState<Article[]>([]);
  const [issues, setIssues] = useState<CitizenIssue[]>([]);
  const [activePoll, setActivePoll] = useState<PollWithOptions | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Write/Edit Article form
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [category, setCategory] = useState<string>(CATEGORY_NAMES[0]);
  const [author, setAuthor] = useState("Editorial Desk");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("/images/seed/default-news.svg");
  const [isPinned, setIsPinned] = useState(false);
  const [savingArticle, setSavingArticle] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Manage Articles filters
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  // Poll Manager form
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", "", ""]);
  const [savingPoll, setSavingPoll] = useState(false);

  // Change Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newAdminUsername, setNewAdminUsername] = useState("admin");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  function showToast(type: "success" | "error", text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }

  const loadDashboardData = useCallback(async () => {
    try {
      const [artRes, issRes, pollRes] = await Promise.all([
        fetch("/api/articles?status=all&limit=100"),
        fetch("/api/issues"),
        fetch("/api/poll"),
      ]);
      if (artRes.ok) {
        const d = await artRes.json();
        setArticles(d.articles || []);
      }
      if (issRes.ok) {
        const d = await issRes.json();
        setIssues(d.issues || []);
      }
      if (pollRes.ok) {
        const d = await pollRes.json();
        setActivePoll(d.poll || null);
      }
    } catch {
      // ignore transient errors
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
        if (data.username) {
          setNewAdminUsername(data.username);
        }
        if (data.authenticated) {
          await loadDashboardData();
        }
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [loadDashboardData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok && data.authenticated) {
        setAuthenticated(true);
        await loadDashboardData();
      } else {
        setLoginError(data.error || "Invalid credentials.");
      }
    } catch {
      setLoginError("Network error.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setUsername("");
    setPassword("");
  }

  function resetArticleForm() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setSlugManuallyEdited(false);
    setCategory(CATEGORY_NAMES[0]);
    setAuthor("Editorial Desk");
    setExcerpt("");
    setContent("");
    setFeaturedImage("/images/seed/default-news.svg");
    setIsPinned(false);
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(slugify(val));
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setFeaturedImage(data.url);
        showToast("success", "Image uploaded locally.");
      } else {
        showToast("error", data.error || "Image upload failed.");
      }
    } catch {
      showToast("error", "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSaveArticle(targetStatus: "published" | "draft") {
    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      showToast("error", "Title, excerpt, and content are required.");
      return;
    }
    setSavingArticle(true);
    try {
      const payload = {
        title,
        slug: slug || slugify(title),
        category,
        author,
        excerpt,
        content,
        featured_image: featuredImage || "/images/seed/default-news.svg",
        is_pinned: isPinned,
        status: targetStatus,
      };

      const res = await fetch(
        editingId ? `/api/articles/${editingId}` : "/api/articles",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (res.ok && data.article) {
        showToast(
          "success",
          editingId
            ? `Article "${data.article.title}" updated (${targetStatus}).`
            : `Article "${data.article.title}" ${
                targetStatus === "published" ? "published live" : "saved as draft"
              }!`
        );
        resetArticleForm();
        await loadDashboardData();
        setActiveTab("manage");
      } else {
        showToast("error", data.error || "Failed to save article.");
      }
    } catch {
      showToast("error", "Network error while saving article.");
    } finally {
      setSavingArticle(false);
    }
  }

  function startEditArticle(article: Article) {
    setEditingId(article.id);
    setTitle(article.title);
    setSlug(article.slug);
    setSlugManuallyEdited(true);
    setCategory(article.category);
    setAuthor(article.author);
    setExcerpt(article.excerpt);
    setContent(article.content);
    setFeaturedImage(article.featured_image);
    setIsPinned(article.is_pinned === 1);
    setActiveTab("write");
  }

  async function handleDeleteArticle(id: number, artTitle: string) {
    if (!confirm(`Delete article "${artTitle}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("success", "Article deleted.");
      await loadDashboardData();
    } else {
      showToast("error", "Failed to delete article.");
    }
  }

  async function handleIssueAction(
    id: number,
    action: "mark_reviewed" | "convert_to_draft"
  ) {
    const res = await fetch(`/api/issues/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        action === "convert_to_draft"
          ? { action: "convert_to_draft" }
          : { status: "reviewed" }
      ),
    });
    if (res.ok) {
      showToast(
        "success",
        action === "convert_to_draft"
          ? "Converted citizen issue into a Draft Article!"
          : "Marked submission as reviewed."
      );
      await loadDashboardData();
    } else {
      showToast("error", "Failed to update submission.");
    }
  }

  async function handleSavePoll(e: React.FormEvent) {
    e.preventDefault();
    const cleanedOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!pollQuestion.trim() || cleanedOptions.length < 2) {
      showToast("error", "Provide a poll question and at least 2 options.");
      return;
    }
    setSavingPoll(true);
    try {
      const res = await fetch("/api/poll", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: pollQuestion,
          options: cleanedOptions,
        }),
      });
      if (res.ok) {
        showToast("success", "Weekly Poll updated live on Homepage!");
        setPollQuestion("");
        setPollOptions(["", "", ""]);
        await loadDashboardData();
      } else {
        const d = await res.json();
        showToast("error", d.error || "Failed to update poll.");
      }
    } finally {
      setSavingPoll(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("error", "New password and confirmation do not match.");
      return;
    }
    if (newPassword.length < 8) {
      showToast("error", "New password must be at least 8 characters long.");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          newUsername: newAdminUsername,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("success", "Admin password updated and saved securely!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        showToast("error", data.error || "Failed to update password.");
      }
    } catch {
      showToast("error", "Network error while updating password.");
    } finally {
      setSavingPassword(false);
    }
  }

  if (!authChecked) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center text-slate-500">
        Verifying editorial session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 shadow-sm">
          <div className="flex items-center gap-2 text-[#8B1111] mb-2">
            <Lock className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Editorial Access
            </span>
          </div>
          <h1 className="font-serif font-black text-2xl text-[#0F172A]">
            Admin Dashboard Sign In
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Sign in to publish articles, manage polls, and review citizen issues.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
              />
            </div>

            {loginError && (
              <p className="text-xs text-red-700 font-semibold">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 px-4 rounded-lg bg-[#8B1111] hover:bg-red-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {loggingIn ? "Signing In..." : "Sign In to Newsroom"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredArticles = articles.filter((a) => {
    const catOk = filterCategory === "all" || a.category === filterCategory;
    const statusOk = filterStatus === "all" || a.status === filterStatus;
    return catOk && statusOk;
  });

  const pendingIssuesCount = issues.filter((i) => i.status === "pending").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#8B1111]">
            New Political Era Newsroom
          </span>
          <h1 className="font-serif font-black text-3xl text-[#0F172A]">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`mt-4 px-4 py-3 rounded-lg text-sm font-semibold border ${
            toast.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-4">
        <button
          type="button"
          onClick={() => setActiveTab("write")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
            activeTab === "write"
              ? "bg-[#8B1111] text-white"
              : "bg-slate-100 text-[#1E293B] hover:bg-slate-200"
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>{editingId ? "Edit Article" : "Write & Publish"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("manage")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
            activeTab === "manage"
              ? "bg-[#8B1111] text-white"
              : "bg-slate-100 text-[#1E293B] hover:bg-slate-200"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Manage Articles ({articles.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("inbox")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
            activeTab === "inbox"
              ? "bg-[#8B1111] text-white"
              : "bg-slate-100 text-[#1E293B] hover:bg-slate-200"
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>
            Submissions Inbox ({pendingIssuesCount} pending)
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("poll")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
            activeTab === "poll"
              ? "bg-[#8B1111] text-white"
              : "bg-slate-100 text-[#1E293B] hover:bg-slate-200"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Poll Manager</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("security")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
            activeTab === "security"
              ? "bg-[#8B1111] text-white"
              : "bg-slate-100 text-[#1E293B] hover:bg-slate-200"
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Change Password</span>
        </button>
      </div>

      {/* TAB 1: WRITE & PUBLISH */}
      {activeTab === "write" && (
        <div className="mt-8 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif font-bold text-2xl text-[#0F172A]">
              {editingId ? "Edit Article" : "Write & Publish New Article"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetArticleForm}
                className="text-xs font-semibold text-[#8B1111] hover:underline cursor-pointer"
              >
                Cancel Edit &amp; Start New
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Headline *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter compelling political headline..."
                  className="w-full px-3.5 py-2.5 text-base font-serif border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  URL Slug (SEO-Friendly)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="auto-generated-from-title"
                  className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Excerpt (2-line summary) *
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Concise editorial summary displayed on the homepage and category cards..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Article Content (Markdown Supported) *
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setContent((c) => `${c}\n## Section Heading\n`)}
                      className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                    >
                      + H2
                    </button>
                    <button
                      type="button"
                      onClick={() => setContent((c) => `${c} **bold text** `)}
                      className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                    >
                      Bold
                    </button>
                    <button
                      type="button"
                      onClick={() => setContent((c) => `${c}\n> Quoted statement\n`)}
                      className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                    >
                      Quote
                    </button>
                    <button
                      type="button"
                      onClick={() => setContent((c) => `${c}\n- Key point\n`)}
                      className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                    >
                      List
                    </button>
                  </div>
                </div>
                <textarea
                  rows={12}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your full investigative report or analysis here..."
                  className="w-full px-3.5 py-3 text-sm leading-relaxed border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                />
              </div>
            </div>

            {/* Right Sidebar Controls */}
            <div className="lg:col-span-4 space-y-5">
              <div className="p-4 bg-slate-50 border border-[#E2E8F0] rounded-xl space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Strict Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-semibold bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                  >
                    {CATEGORY_NAMES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Author
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                  />
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="w-4 h-4 accent-[#8B1111]"
                  />
                  <span className="text-sm font-semibold text-[#0F172A]">
                    Pin to Hero (Top Story)
                  </span>
                </label>
              </div>

              {/* Featured Image Upload or URL */}
              <div className="p-4 bg-slate-50 border border-[#E2E8F0] rounded-xl space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Featured Image (16:9)
                </label>
                <div className="aspect-video rounded-lg overflow-hidden bg-slate-200 border border-[#E2E8F0]">
                  <img
                    src={featuredImage || "/images/seed/default-news.svg"}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>

                <label className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg border border-dashed border-slate-400 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0F172A] cursor-pointer">
                  <Upload className="w-4 h-4 text-[#8B1111]" />
                  <span>{uploadingImage ? "Uploading..." : "Upload Local Image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Or paste Image URL:
                  </label>
                  <input
                    type="text"
                    value={featuredImage}
                    onChange={(e) => setFeaturedImage(e.target.value)}
                    placeholder="https://... or /images/seed/political-1.svg"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                  />
                </div>
              </div>

              {/* Publish / Draft Controls */}
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={savingArticle}
                  onClick={() => handleSaveArticle("published")}
                  className="w-full py-3 px-4 rounded-lg bg-[#8B1111] hover:bg-red-800 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  {savingArticle ? "Saving..." : "Publish Article Live"}
                </button>
                <button
                  type="button"
                  disabled={savingArticle}
                  onClick={() => handleSaveArticle("draft")}
                  className="w-full py-2.5 px-4 rounded-lg border border-[#0F172A] text-[#0F172A] hover:bg-slate-100 text-sm font-semibold transition-colors cursor-pointer"
                >
                  Save as Draft
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE ARTICLES */}
      {activeTab === "manage" && (
        <div className="mt-8 bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="font-serif font-bold text-2xl text-[#0F172A]">
              Manage Articles
            </h2>
            <div className="flex flex-wrap gap-3">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 text-xs font-semibold border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="all">All Categories</option>
                {CATEGORY_NAMES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 text-xs font-semibold border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Title</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Views</th>
                  <th className="py-3 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredArticles.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-50">
                    <td className="py-3.5 pr-4 max-w-md">
                      <p className="font-serif font-bold text-[#0F172A] line-clamp-1">
                        {art.title}
                      </p>
                      <span className="text-xs text-slate-500">
                        By {art.author}
                        {art.is_pinned === 1 ? " • 📌 Pinned Hero" : ""}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 text-[11px] font-bold uppercase bg-red-50 text-[#8B1111] rounded">
                        {art.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 text-[11px] font-bold uppercase rounded ${
                          art.status === "published"
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {art.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600">
                      {art.views.toLocaleString()}
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={
                            art.status === "published"
                              ? `/article/${art.slug}`
                              : `/article/${art.slug}?preview=1`
                          }
                          target="_blank"
                          className="p-1.5 rounded text-slate-600 hover:text-[#0F172A] hover:bg-slate-200"
                          title="Live Preview"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => startEditArticle(art)}
                          className="p-1.5 rounded text-blue-700 hover:bg-blue-50 cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteArticle(art.id, art.title)}
                          className="p-1.5 rounded text-red-700 hover:bg-red-50 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SUBMISSIONS INBOX */}
      {activeTab === "inbox" && (
        <div className="mt-8 space-y-4">
          <h2 className="font-serif font-bold text-2xl text-[#0F172A]">
            Citizen Submissions Inbox
          </h2>
          {issues.length === 0 ? (
            <div className="p-8 border border-[#E2E8F0] rounded-xl text-center text-slate-500">
              No citizen issues submitted yet.
            </div>
          ) : (
            issues.map((issue) => (
              <div
                key={issue.id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 text-[11px] font-bold uppercase bg-[#8B1111] text-white rounded-xs">
                      {issue.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 text-[11px] font-bold uppercase rounded-xs ${
                        issue.status === "pending"
                          ? "bg-amber-100 text-amber-900"
                          : issue.status === "converted"
                          ? "bg-blue-100 text-blue-900"
                          : "bg-emerald-100 text-emerald-900"
                      }`}
                    >
                      {issue.status}
                    </span>
                    {issue.is_confidential === 1 && (
                      <span className="px-2.5 py-0.5 text-[11px] font-bold uppercase bg-[#0F172A] text-white rounded-xs">
                        Confidential Source
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(issue.created_at).toLocaleString()}
                  </span>
                </div>

                <h3 className="font-serif font-bold text-lg text-[#0F172A]">
                  {issue.headline}
                </h3>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  From: {issue.name} ({issue.contact}) &middot; Location:{" "}
                  {issue.city_region}
                </p>
                <p className="mt-3 text-sm text-[#1E293B] leading-relaxed whitespace-pre-line">
                  {issue.details}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2.5">
                  {issue.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => handleIssueAction(issue.id, "mark_reviewed")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Mark as Reviewed</span>
                    </button>
                  )}
                  {issue.status !== "converted" && (
                    <button
                      type="button"
                      onClick={() => handleIssueAction(issue.id, "convert_to_draft")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Convert to Draft Article</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: POLL MANAGER */}
      {activeTab === "poll" && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs">
            <h2 className="font-serif font-bold text-2xl text-[#0F172A] mb-4">
              Create / Update Weekly Poll
            </h2>
            <form onSubmit={handleSavePoll} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Poll Question *
                </label>
                <input
                  type="text"
                  required
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="e.g., Should municipal elections adopt ranked-choice voting?"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Answer Options (2 to 6) *
                </label>
                {pollOptions.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...pollOptions];
                      next[idx] = e.target.value;
                      setPollOptions(next);
                    }}
                    placeholder={`Option ${idx + 1}`}
                    className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                  />
                ))}
                {pollOptions.length < 6 && (
                  <button
                    type="button"
                    onClick={() => setPollOptions([...pollOptions, ""])}
                    className="text-xs font-semibold text-[#8B1111] hover:underline cursor-pointer"
                  >
                    + Add Another Option
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={savingPoll}
                className="px-6 py-2.5 rounded-lg bg-[#8B1111] hover:bg-red-800 text-white text-sm font-semibold cursor-pointer"
              >
                {savingPoll ? "Publishing Poll..." : "Publish New Weekly Poll"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 bg-slate-50 border border-[#E2E8F0] rounded-xl p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8B1111] mb-2">
              Currently Live on Homepage
            </h3>
            {activePoll ? (
              <div>
                <p className="font-serif font-bold text-lg text-[#0F172A] mb-4">
                  {activePoll.question}
                </p>
                <div className="space-y-2.5">
                  {activePoll.options.map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between text-sm bg-white p-2.5 rounded border border-[#E2E8F0]"
                    >
                      <span>{o.label}</span>
                      <span className="font-bold text-[#0F172A]">
                        {o.votes} votes
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Total votes: {activePoll.totalVotes.toLocaleString()}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No active poll.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: CHANGE PASSWORD */}
      {activeTab === "security" && (
        <div className="mt-8 max-w-lg bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 text-[#8B1111] mb-2">
            <KeyRound className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Account Security
            </span>
          </div>
          <h2 className="font-serif font-bold text-2xl text-[#0F172A] mb-2">
            Change Admin Username &amp; Password
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Your updated credentials are hashed and stored securely in the local
            SQLite database.
          </p>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Admin Username *
              </label>
              <input
                type="text"
                required
                value={newAdminUsername}
                onChange={(e) => setNewAdminUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Current Password *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                New Password (min 8 characters) *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new strong password"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="w-full py-2.5 px-4 rounded-lg bg-[#8B1111] hover:bg-red-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {savingPassword ? "Updating..." : "Update Credentials"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
