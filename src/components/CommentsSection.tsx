"use client";

import { useState } from "react";
import type { Comment } from "@/lib/db";
import { MessageSquare } from "lucide-react";

export default function CommentsSection({
  articleId,
  initialComments,
}: {
  articleId: number;
  initialComments: Comment[];
}) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!authorName.trim() || !content.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, authorName, content }),
      });
      const data = await res.json();
      if (res.ok && data.comment) {
        setComments((prev) => [data.comment, ...prev]);
        setAuthorName("");
        setContent("");
      } else {
        setError(data.error || "Could not post comment.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-12 pt-8 border-t border-[#E2E8F0]">
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="w-5 h-5 text-[#8B1111]" />
        <h2 className="font-serif font-bold text-2xl text-[#0F172A]">
          Reader Discussion ({comments.length})
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-slate-50 border border-[#E2E8F0] rounded-xl p-5 mb-8 space-y-4"
      >
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Your Name
          </label>
          <input
            type="text"
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Enter your full name"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Your Comment
          </label>
          <textarea
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share a thoughtful, respectful perspective..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
          />
        </div>
        {error && <p className="text-xs text-red-700 font-medium">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-[#8B1111] hover:bg-red-800 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {submitting ? "Posting..." : "Post Comment"}
        </button>
      </form>

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-slate-500">
            No comments yet. Be the first reader to weigh in.
          </p>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className="p-4 border border-[#E2E8F0] rounded-lg bg-white"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-sm text-[#0F172A]">
                  {comment.author_name}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(comment.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
              <p className="text-sm text-[#1E293B] leading-relaxed">
                {comment.content}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
