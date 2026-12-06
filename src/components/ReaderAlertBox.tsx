"use client";

import { useState } from "react";
import { Mail } from "lucide-react";

export default function ReaderAlertBox() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("success");
        setMessage(data.message || "Subscribed successfully.");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error || "Could not subscribe.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <div className="bg-[#0F172A] text-white rounded-xl p-5 border border-slate-800">
      <div className="flex items-center gap-2 text-[#FCA5A5] mb-2">
        <Mail className="w-4 h-4" />
        <span className="text-xs font-bold uppercase tracking-wider">
          Reader Alerts
        </span>
      </div>
      <h3 className="font-serif font-bold text-lg leading-snug">
        Morning Briefing &amp; Breaking Policy Alerts
      </h3>
      <p className="mt-2 text-xs text-slate-300 leading-relaxed">
        Get our top investigative reports and election updates delivered straight
        to your inbox.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-800 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-[#8B1111]"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full py-2.5 px-4 rounded-lg bg-[#8B1111] hover:bg-red-800 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {status === "loading" ? "Subscribing..." : "Subscribe Free"}
        </button>
      </form>

      {message && (
        <p
          className={`mt-3 text-xs font-medium ${
            status === "success" ? "text-emerald-400" : "text-red-300"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
