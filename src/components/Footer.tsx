import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t-4 border-[#8B1111] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand Overview & Socials */}
          <div>
            <Link href="/" className="inline-block">
              <span className="font-serif font-black text-2xl text-white">
                New Political <span className="text-[#EF4444]">Era</span>
              </span>
            </Link>
            <p className="mt-2 text-xs uppercase tracking-widest text-slate-400 font-semibold">
              Independent Analysis. Fearless Voices.
            </p>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              Non-partisan, investigative political journalism dedicated to
              transparent governance, civic accountability, and public-interest
              reporting.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-white underline underline-offset-4"
              >
                Facebook
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-white underline underline-offset-4"
              >
                YouTube
              </a>
              <a
                href="https://wa.me/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-white underline underline-offset-4"
              >
                WhatsApp
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-white underline underline-offset-4"
              >
                Instagram
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-white underline underline-offset-4"
              >
                X
              </a>
            </div>
          </div>

          {/* Column 2: Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Coverage Desks
            </h3>
            <ul className="space-y-2.5 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Quick / Legal Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Editorial & Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-slate-300 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/editorial-policy"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Editorial Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-slate-300 hover:text-white transition-colors">
                  Admin Desk
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Raise Your Voice CTA Box */}
          <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#FCA5A5] mb-1">
                Citizen Desk
              </span>
              <h3 className="font-serif font-bold text-lg text-white">
                Raise Your Voice
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Witnessing civic neglect, electoral irregularities, or policy
                failures in your constituency? Share your report confidentially.
              </p>
            </div>
            <Link
              href="/submit-issue"
              className="mt-5 inline-flex items-center justify-center px-4 py-2.5 rounded-full bg-[#8B1111] hover:bg-red-800 text-white text-sm font-semibold transition-colors"
            >
              Submit Your Issue
            </Link>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} New Political Era. All rights reserved.</p>
          <p>Independent Analysis. Fearless Voices.</p>
        </div>
      </div>
    </footer>
  );
}
