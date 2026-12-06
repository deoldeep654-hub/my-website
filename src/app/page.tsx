import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { getActivePoll, getHomepageData } from "@/lib/db";
import { formatEditorialDate } from "@/components/ArticleCard";
import LatestFeedWithLoadMore from "@/components/LatestFeedWithLoadMore";
import WeeklyPollWidget from "@/components/WeeklyPollWidget";
import ReaderAlertBox from "@/components/ReaderAlertBox";
import { ArrowRight, Flame, TrendingUp } from "lucide-react";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { heroArticle, secondaryHero, feedArticles, mostRead, categoryHighlights } =
    getHomepageData();
  const activePoll = getActivePoll();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 1. Hero Magazine Grid (60/40 Split) */}
      <section aria-label="Featured Coverage" className="pb-10 border-b border-[#E2E8F0]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 60% (7 cols): Hero Article */}
          <div className="lg:col-span-7">
            {heroArticle ? (
              <article className="group">
                <Link
                  href={`/article/${heroArticle.slug}`}
                  className="block aspect-video rounded-xl overflow-hidden bg-slate-100 border border-[#E2E8F0]"
                >
                  <img
                    src={heroArticle.featured_image || "/images/seed/default-news.svg"}
                    alt={heroArticle.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </Link>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/category/${heroArticle.category_slug}`}
                    className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-[#8B1111] text-white rounded-xs"
                  >
                    {heroArticle.category}
                  </Link>
                  {heroArticle.is_pinned === 1 && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#8B1111]">
                      <Flame className="w-3.5 h-3.5" />
                      Top Story
                    </span>
                  )}
                  <span className="text-xs text-slate-500">
                    {formatEditorialDate(heroArticle.created_at)}
                  </span>
                </div>

                <Link href={`/article/${heroArticle.slug}`} className="block mt-2.5">
                  <h1 className="font-serif font-black text-2xl sm:text-3xl lg:text-4xl text-[#0F172A] group-hover:text-[#8B1111] transition-colors leading-tight">
                    {heroArticle.title}
                  </h1>
                </Link>

                <p className="mt-3 text-base text-slate-600 leading-relaxed line-clamp-2">
                  {heroArticle.excerpt}
                </p>

                <div className="mt-3 text-xs font-semibold text-slate-700">
                  By {heroArticle.author} &middot;{" "}
                  <span className="text-slate-500 font-normal">
                    {heroArticle.views.toLocaleString()} reads
                  </span>
                </div>
              </article>
            ) : (
              <div className="p-10 border border-[#E2E8F0] rounded-xl text-center text-slate-500">
                No published articles yet. Visit the Admin Dashboard to publish your first story.
              </div>
            )}
          </div>

          {/* Right 40% (5 cols): Next 3 Latest Articles Stacked */}
          <div className="lg:col-span-5 flex flex-col divide-y divide-[#E2E8F0] border-t lg:border-t-0 border-[#E2E8F0] pt-6 lg:pt-0">
            <div className="pb-3 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#8B1111]">
                Latest Dispatches
              </h2>
              <span className="text-xs text-slate-400">Updated Live</span>
            </div>

            {secondaryHero.map((article) => (
              <article
                key={article.id}
                className="py-4 first:pt-2 last:pb-0 group flex gap-4 items-start"
              >
                <Link
                  href={`/article/${article.slug}`}
                  className="w-32 sm:w-36 shrink-0 aspect-video rounded-md overflow-hidden bg-slate-100 border border-[#E2E8F0]"
                >
                  <img
                    src={article.featured_image || "/images/seed/default-news.svg"}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/category/${article.category_slug}`}
                    className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#8B1111] mb-1"
                  >
                    {article.category}
                  </Link>
                  <Link href={`/article/${article.slug}`} className="block">
                    <h3 className="font-serif font-bold text-sm sm:text-base text-[#0F172A] group-hover:text-[#8B1111] transition-colors leading-snug line-clamp-2">
                      {article.title}
                    </h3>
                  </Link>
                  <p className="mt-1.5 text-xs text-slate-500">
                    {article.author} &middot; {formatEditorialDate(article.created_at)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Latest Articles + Sidebar (70/30 Split) */}
      <section className="py-10 border-b border-[#E2E8F0]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 70% (8 cols): 2-Column Card Grid with Load More */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-6 pb-2 border-b-2 border-[#0F172A]">
              <h2 className="font-serif font-bold text-2xl text-[#0F172A]">
                Latest Articles
              </h2>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Chronological Feed
              </span>
            </div>

            <LatestFeedWithLoadMore articles={feedArticles} />
          </div>

          {/* Right 30% (4 cols): Most Read, Weekly Poll, Reader Alerts */}
          <aside className="lg:col-span-4 space-y-8">
            {/* Most Read Top 5 */}
            <div className="bg-slate-50 border border-[#E2E8F0] rounded-xl p-5">
              <div className="flex items-center gap-2 text-[#8B1111] mb-4 pb-2 border-b border-[#E2E8F0]">
                <TrendingUp className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  Most Read
                </h3>
              </div>
              <ol className="space-y-4">
                {mostRead.map((item, idx) => (
                  <li key={item.id} className="flex items-start gap-3 group">
                    <span className="font-serif font-black text-2xl text-slate-300 group-hover:text-[#8B1111] transition-colors leading-none w-6 shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/category/${item.category_slug}`}
                        className="text-[10px] font-bold uppercase tracking-wider text-[#8B1111]"
                      >
                        {item.category}
                      </Link>
                      <Link href={`/article/${item.slug}`} className="block">
                        <h4 className="font-serif font-bold text-sm text-[#0F172A] group-hover:text-[#8B1111] transition-colors leading-snug line-clamp-2">
                          {item.title}
                        </h4>
                      </Link>
                      <span className="text-[11px] text-slate-500">
                        {item.views.toLocaleString()} reads
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Interactive Weekly Political Poll */}
            <WeeklyPollWidget initialPoll={activePoll} />

            {/* Reader Alert Signup Box */}
            <ReaderAlertBox />
          </aside>
        </div>
      </section>

      {/* 3. Category Highlights */}
      <section className="pt-10 space-y-12" aria-label="Category Highlights">
        {CATEGORIES.map((cat) => {
          const items = categoryHighlights[cat.slug] || [];
          return (
            <div key={cat.slug}>
              <div className="flex items-center justify-between mb-5 pb-2 border-b-2 border-[#0F172A]">
                <div>
                  <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#0F172A]">
                    {cat.name}
                  </h2>
                </div>
                <Link
                  href={`/category/${cat.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#8B1111] hover:underline"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {items.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  No stories published in {cat.name} yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {items.map((article) => (
                    <article
                      key={article.id}
                      className="group border border-[#E2E8F0] rounded-lg overflow-hidden bg-white hover:shadow-md transition-shadow"
                    >
                      <Link
                        href={`/article/${article.slug}`}
                        className="block aspect-video overflow-hidden bg-slate-100"
                      >
                        <img
                          src={article.featured_image || "/images/seed/default-news.svg"}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </Link>
                      <div className="p-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B1111]">
                          {article.category}
                        </span>
                        <Link href={`/article/${article.slug}`} className="block mt-1">
                          <h3 className="font-serif font-bold text-base text-[#0F172A] group-hover:text-[#8B1111] transition-colors leading-snug line-clamp-2">
                            {article.title}
                          </h3>
                        </Link>
                        <p className="mt-2 text-xs text-slate-500">
                          {article.author} &middot; {formatEditorialDate(article.created_at)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
