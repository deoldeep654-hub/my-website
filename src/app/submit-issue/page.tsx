"use client";

import { useState } from "react";
import { CATEGORY_NAMES } from "@/lib/categories";
import { CheckCircle2, Lock, MessageCircle, ShieldAlert } from "lucide-react";

export default function SubmitIssuePage() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [cityRegion, setCityRegion] = useState("");
  const [category, setCategory] = useState<string>(CATEGORY_NAMES[3]); // Public Issues default
  const [headline, setHeadline] = useState("");
  const [details, setDetails] = useState("");
  const [isConfidential, setIsConfidential] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSubmittedId(null);

    try {
      const res = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          city_region: cityRegion,
          category,
          headline,
          details,
          is_confidential: isConfidential,
        }),
      });
      const data = await res.json();
      if (res.ok && data.issue) {
        setSubmittedId(data.issue.id);
        setName("");
        setContact("");
        setCityRegion("");
        setHeadline("");
        setDetails("");
        setIsConfidential(false);
      } else {
        setError(data.error || "Please check all fields and try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function buildWhatsAppUrl() {
    const text = `*New Political Era — Citizen Issue Submission*%0A*Category:* ${encodeURIComponent(
      category
    )}%0A*Headline:* ${encodeURIComponent(
      headline || "Citizen Report"
    )}%0A*Location:* ${encodeURIComponent(
      cityRegion || "Not specified"
    )}%0A*Confidential:* ${isConfidential ? "Yes" : "No"}%0A%0A${encodeURIComponent(
      details || "Sharing a public-interest issue with the editorial desk."
    )}`;
    return `https://wa.me/?text=${text}`;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 pb-6 border-b border-[#E2E8F0]">
        <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-[#8B1111] text-white rounded-xs mb-3">
          Citizen Desk
        </span>
        <h1 className="font-serif font-black text-3xl sm:text-4xl text-[#0F172A]">
          Submit Your Issue
        </h1>
        <p className="mt-2 text-slate-600 max-w-2xl">
          Have a story tip, civic grievance, or electoral concern? Our investigative
          editors review every submission for potential reporting.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Validated Citizen Form */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 shadow-xs">
          {submittedId && (
            <div className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-emerald-900">
                  Issue Submitted Successfully (Reference #{submittedId})
                </p>
                <p className="text-xs text-emerald-800 mt-1">
                  Thank you. Your submission has been saved securely to our Editorial
                  Inbox for review.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Email or Phone *
                </label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="email@example.com or +1-555-0199"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  City / Region *
                </label>
                <input
                  type="text"
                  required
                  value={cityRegion}
                  onChange={(e) => setCityRegion(e.target.value)}
                  placeholder="e.g., Springfield, District 4"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Issue Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg bg-white focus:outline-none focus:border-[#8B1111]"
                >
                  {CATEGORY_NAMES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Issue Headline *
              </label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Brief, clear summary of the issue"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Detailed Description *
              </label>
              <textarea
                required
                rows={5}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Include dates, locations, departments involved, and verifiable facts..."
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#8B1111]"
              />
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isConfidential}
                onChange={(e) => setIsConfidential(e.target.checked)}
                className="w-4 h-4 accent-[#8B1111]"
              />
              <span className="text-sm font-medium text-[#1E293B]">
                Keep my identity confidential
              </span>
            </label>

            {error && <p className="text-sm text-red-700 font-medium">{error}</p>}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-lg bg-[#8B1111] hover:bg-red-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Issue to Editorial Desk"}
              </button>

              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send via WhatsApp</span>
              </a>
            </div>
          </form>
        </div>

        {/* Right Column: Submission Guidelines & Privacy Protection */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-50 border border-[#E2E8F0] rounded-xl p-6">
            <div className="flex items-center gap-2 text-[#8B1111] mb-3">
              <ShieldAlert className="w-5 h-5" />
              <h2 className="font-serif font-bold text-lg text-[#0F172A]">
                Submission Guidelines
              </h2>
            </div>
            <ul className="space-y-3 text-sm text-slate-600 leading-relaxed list-disc pl-5">
              <li>
                Focus on verifiable public-interest facts, policy impacts, or
                documented civic/electoral concerns.
              </li>
              <li>
                Avoid unverified personal attacks or defamatory rumors without
                supporting context.
              </li>
              <li>
                Our editors may contact you via your provided email or phone to
                verify details before publishing.
              </li>
              <li>
                Selected submissions may be investigated and converted into full
                editorial reports.
              </li>
            </ul>
          </div>

          <div className="bg-[#0F172A] text-white rounded-xl p-6 border border-slate-800">
            <div className="flex items-center gap-2 text-[#FCA5A5] mb-3">
              <Lock className="w-5 h-5" />
              <h2 className="font-serif font-bold text-lg">
                Privacy &amp; Source Protection
              </h2>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              When you check <strong>&ldquo;Keep my identity confidential,&rdquo;</strong>{" "}
              your name and contact details are strictly restricted to senior
              editorial staff for verification and will never appear in published
              articles or public archives.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
