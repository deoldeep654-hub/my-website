import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/lib/categories";
import { getPublishedArticlesByCategory } from "@/lib/db";
import ArticleCard from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { slug } = await params;
  const { sort } = await searchParams;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const activeSort = sort === "most-read" ? "most-read" : "newest";
  const articles = getPublishedArticlesByCategory(category.slug, activeSort);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Styled Category Header */}
      <div className="bg-[#0F172A] text-white rounded-xl p-8 sm:p-10 mb-8 border-l-8 border-[#8B1111]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#FCA5A5] mb-2">
              Coverage Desk
            </span>
            <h1 className="font-serif font-black text-3xl sm:text-4xl text-white">
              {category.name}
            </h1>
            <p className="mt-3 text-slate-300 max-w-2xl text-sm sm:text-base leading-relaxed">
              {category.description}
            </p>
          </div>

          {/* Sort Controls */}
          <div className="flex items-center gap-2 bg-slate-800/80 p-1 rounded-lg border border-slate-700 shrink-0 self-start md:self-auto">
            <Link
              href={`/category/${category.slug}?sort=newest`}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeSort === "newest"
                  ? "bg-[#8B1111] text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Newest
            </Link>
            <Link
              href={`/category/${category.slug}?sort=most-read`}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeSort === "most-read"
                  ? "bg-[#8B1111] text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Most Read
            </Link>
          </div>
        </div>
      </div>

      {/* Filtered Article Grid */}
      {articles.length === 0 ? (
        <div className="p-12 border border-[#E2E8F0] rounded-xl text-center">
          <p className="font-serif font-bold text-lg text-[#0F172A]">
            No articles published under {category.name} yet.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Publish a story in the Admin Dashboard and assign it to {category.name}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
