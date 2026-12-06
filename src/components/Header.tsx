"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShieldCheck, X } from "lucide-react";

interface SearchResult {
  id: number;
  title: string;
  slug: string;
  category: string;
  created_at: string;
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Political Issues", href: "/category/political-issues" },
  { label: "Social Issues", href: "/category/social-issues" },
  { label: "Election Issues", href: "/category/election-issues" },
  { label: "Public Issues", href: "/category/public-issues" },
];

export default function Header() {
  const pathname = usePathname();
  const [todayDate, setTodayDate] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const formatted = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date());
    setTodayDate(formatted);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearchQuery("");
      setSearchResults([]);
    }
  }, [searchOpen]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setSearchResults(data.articles || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <>
      {/* Top Dark Bar (#0F172A) */}
      <div className="bg-[#0F172A] text-slate-300 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between">
          <div className="font-medium tracking-wide truncate">
            {todayDate || "Independent Political Journalism"}
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="hover:text-white transition-colors"
            >
              Facebook
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="hover:text-white transition-colors hidden sm:inline"
            >
              YouTube
            </a>
            <a
              href="https://wa.me/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="hover:text-white transition-colors"
            >
              WhatsApp
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="hover:text-white transition-colors hidden sm:inline"
            >
              Instagram
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="hover:text-white transition-colors"
            >
              X
            </a>
          </div>
        </div>
      </div>

      {/* Sticky Main Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#E2E8F0] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Left: Brand Logo + Tagline */}
            <Link href="/" className="flex flex-col shrink-0 group">
              <span className="font-serif font-black text-xl sm:text-2xl tracking-tight text-[#0F172A] group-hover:text-[#8B1111] transition-colors">
                New Political <span className="text-[#8B1111]">Era</span>
              </span>
              <span className="text-[11px] uppercase tracking-widest text-slate-500 font-medium">
                Independent Analysis. Fearless Voices.
              </span>
            </Link>

            {/* Center: Exactly 5 Navigation Links */}
            <nav
              aria-label="Main Navigation"
              className="hidden lg:flex items-center gap-6"
            >
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-sm font-semibold whitespace-nowrap py-1 border-b-2 transition-colors ${
                      isActive
                        ? "text-[#8B1111] border-[#8B1111]"
                        : "text-[#1E293B] border-transparent hover:text-[#8B1111]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Submit Issue Pill, Search, Admin, Mobile Drawer */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <Link
                href="/submit-issue"
                className="hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[#8B1111] text-[#8B1111] hover:bg-[#8B1111] hover:text-white transition-colors whitespace-nowrap"
              >
                Submit Your Issue
              </Link>

              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label="Toggle Search"
                className="p-2 rounded-full text-slate-600 hover:text-[#8B1111] hover:bg-slate-100 transition-colors"
              >
                {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
              </button>

              <Link
                href="/admin"
                className="hidden md:inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0F172A] px-2.5 py-1.5 rounded-md hover:bg-slate-100 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-[#8B1111]" />
                <span>Admin</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Open Navigation Menu"
                className="lg:hidden p-2 rounded-md text-slate-700 hover:bg-slate-100"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Expandable Live Search Bar */}
          {searchOpen && (
            <div className="pb-4 pt-1 border-t border-[#E2E8F0] relative">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search headlines, topics, or categories..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111] bg-slate-50"
                />
              </div>

              {searchQuery.trim() && (
                <div className="mt-2 bg-white border border-[#E2E8F0] rounded-lg shadow-lg max-h-96 overflow-y-auto divide-y divide-slate-100">
                  {searching ? (
                    <div className="p-4 text-sm text-slate-500">Searching articles...</div>
                  ) : searchResults.length === 0 ? (
                    <div className="p-4 text-sm text-slate-500">
                      No published articles matched &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    searchResults.map((item) => (
                      <Link
                        key={item.id}
                        href={`/article/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="block p-3.5 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B1111]">
                            {item.category}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(item.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <p className="font-serif font-bold text-sm text-[#0F172A]">
                          {item.title}
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-2 shadow-md">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block px-3 py-2 rounded-md text-sm font-semibold ${
                    isActive
                      ? "bg-red-50 text-[#8B1111]"
                      : "text-[#1E293B] hover:bg-slate-50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <Link
                href="/submit-issue"
                className="flex-1 text-center px-4 py-2 rounded-full text-xs font-semibold border border-[#8B1111] text-[#8B1111] hover:bg-[#8B1111] hover:text-white transition-colors"
              >
                Submit Your Issue
              </Link>
              <Link
                href="/admin"
                className="px-4 py-2 rounded-md text-xs font-semibold bg-slate-100 text-[#0F172A]"
              >
                Admin
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
