import Link from "next/link";
import { notFound } from "next/navigation";
import { estimateReadTime } from "@/lib/categories";
import {
  getArticleBySlug,
  getCommentsByArticleId,
  getRelatedArticles,
  incrementArticleViews,
} from "@/lib/db";
import { formatEditorialDate } from "@/components/ArticleCard";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import ShareButtons from "@/components/ShareButtons";
import CommentsSection from "@/components/CommentsSection";
import { ChevronRight, Clock, Eye, User } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SingleArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const article = getArticleBySlug(slug, preview === "1");

  if (!article) {
    notFound();
  }

  if (article.status === "published") {
    incrementArticleViews(article.id);
  }

  const readTime = estimateReadTime(article.content);
  const related = getRelatedArticles(article.category_slug, article.id);
  const comments = getCommentsByArticleId(article.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs text-slate-500 mb-6 flex-wrap"
      >
        <Link href="/" className="hover:text-[#8B1111] font-medium">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/category/${article.category_slug}`}
          className="hover:text-[#8B1111] font-medium"
        >
          {article.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-700 truncate max-w-xs sm:max-w-md">
          {article.title}
        </span>
      </nav>

      {/* Draft Banner if Preview */}
      {article.status === "draft" && (
        <div className="mb-6 px-4 py-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold">
          Draft Preview — This article is not yet visible to the public.
        </div>
      )}

      {/* Crimson Category Badge */}
      <Link
        href={`/category/${article.category_slug}`}
        className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-[#8B1111] text-white rounded-xs mb-4"
      >
        {article.category}
      </Link>

      {/* Headline */}
      <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-[42px] text-[#0F172A] leading-tight">
        {article.title}
      </h1>

      {/* Excerpt */}
      <p className="mt-4 text-lg text-slate-600 leading-relaxed font-medium">
        {article.excerpt}
      </p>

      {/* Metadata Bar */}
      <div className="mt-5 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600 pb-6 border-b border-[#E2E8F0]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
          <User className="w-4 h-4 text-[#8B1111]" />
          By {article.author}
        </span>
        <span>&middot;</span>
        <span>{formatEditorialDate(article.created_at)}</span>
        <span>&middot;</span>
        <span className="inline-flex items-center gap-1">
          <Clock className="w-4 h-4 text-slate-400" />
          {readTime} min read
        </span>
        <span>&middot;</span>
        <span className="inline-flex items-center gap-1">
          <Eye className="w-4 h-4 text-slate-400" />
          {(article.views + (article.status === "published" ? 1 : 0)).toLocaleString()} reads
        </span>
      </div>

      {/* 16:9 Featured Image */}
      <div className="my-8 aspect-video rounded-xl overflow-hidden bg-slate-100 border border-[#E2E8F0]">
        <img
          src={article.featured_image || "/images/seed/default-news.svg"}
          alt={article.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Rich Formatted Content */}
      <article>
        <MarkdownRenderer content={article.content} />
      </article>

      {/* One-Click Social Share Buttons */}
      <div className="mt-10">
        <ShareButtons title={article.title} slug={article.slug} />
      </div>

      {/* Reader Comments Section */}
      {article.status === "published" && (
        <CommentsSection articleId={article.id} initialComments={comments} />
      )}

      {/* Related Articles from Same Category */}
      {related.length > 0 && (
        <section className="mt-14 pt-8 border-t-2 border-[#0F172A]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif font-bold text-2xl text-[#0F172A]">
              More from {article.category}
            </h2>
            <Link
              href={`/category/${article.category_slug}`}
              className="text-xs font-bold uppercase tracking-wider text-[#8B1111] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/article/${item.slug}`}
                className="group border border-[#E2E8F0] rounded-lg overflow-hidden bg-white hover:shadow-md transition-shadow"
              >
                <div className="aspect-video overflow-hidden bg-slate-100">
                  <img
                    src={item.featured_image || "/images/seed/default-news.svg"}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3.5">
                  <h3 className="font-serif font-bold text-sm text-[#0F172A] group-hover:text-[#8B1111] line-clamp-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    {formatEditorialDate(item.created_at)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
