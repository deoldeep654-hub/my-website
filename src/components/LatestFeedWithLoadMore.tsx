"use client";

import { useState } from "react";
import type { Article } from "@/lib/db";
import ArticleCard from "./ArticleCard";

export default function LatestFeedWithLoadMore({
  articles,
}: {
  articles: Article[];
}) {
  const [visibleCount, setVisibleCount] = useState(4);
  const visibleArticles = articles.slice(0, visibleCount);
  const hasMore = visibleCount < articles.length;

  if (articles.length === 0) {
    return (
      <div className="p-8 border border-[#E2E8F0] rounded-lg text-center text-slate-500">
        No additional articles in the feed yet.
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleArticles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 4)}
            className="px-6 py-2.5 rounded-full border-2 border-[#0F172A] text-[#0F172A] hover:bg-[#0F172A] hover:text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Load More Articles ({articles.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
