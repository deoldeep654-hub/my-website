import Link from "next/link";
import type { Article } from "@/lib/db";

export function formatEditorialDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group flex flex-col bg-white border border-[#E2E8F0] rounded-lg overflow-hidden hover:shadow-md transition-shadow">
      <Link href={`/article/${article.slug}`} className="block aspect-video overflow-hidden bg-slate-100">
        <img
          src={article.featured_image || "/images/seed/default-news.svg"}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
      </Link>
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <Link
            href={`/category/${article.category_slug}`}
            className="inline-block px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider bg-[#8B1111] text-white rounded-xs"
          >
            {article.category}
          </Link>
          <span className="text-xs text-slate-500">
            {formatEditorialDate(article.created_at)}
          </span>
        </div>

        <Link href={`/article/${article.slug}`} className="block">
          <h3 className="font-serif font-bold text-lg text-[#0F172A] group-hover:text-[#8B1111] transition-colors leading-snug line-clamp-2">
            {article.title}
          </h3>
        </Link>

        <p className="mt-2.5 text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">
          {article.excerpt}
        </p>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="font-medium text-slate-700">By {article.author}</span>
          <span>{article.views.toLocaleString()} reads</span>
        </div>
      </div>
    </article>
  );
}
