"use client";

import { useEffect, useState } from "react";
import type { PollWithOptions } from "@/lib/db";
import { BarChart3, CheckCircle2 } from "lucide-react";

export default function WeeklyPollWidget({
  initialPoll,
}: {
  initialPoll: PollWithOptions | null;
}) {
  const [poll, setPoll] = useState<PollWithOptions | null>(initialPoll);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setPoll(initialPoll);
    if (initialPoll && typeof window !== "undefined") {
      const votedId = localStorage.getItem(`npe_poll_voted_${initialPoll.id}`);
      if (votedId) {
        setHasVoted(true);
        setSelectedOption(Number(votedId));
      } else {
        setHasVoted(false);
        setSelectedOption(null);
      }
    }
  }, [initialPoll]);

  if (!poll) return null;

  async function handleVote(e: React.FormEvent) {
    e.preventDefault();
    if (!poll || !selectedOption || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/poll/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId: selectedOption }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.poll) {
          setPoll(data.poll);
          setHasVoted(true);
          localStorage.setItem(`npe_poll_voted_${poll.id}`, String(selectedOption));
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
      <div className="flex items-center gap-2 text-[#8B1111] mb-2">
        <BarChart3 className="w-4 h-4" />
        <span className="text-xs font-bold uppercase tracking-wider">
          Weekly Political Poll
        </span>
      </div>
      <h3 className="font-serif font-bold text-base text-[#0F172A] leading-snug mb-4">
        {poll.question}
      </h3>

      {!hasVoted ? (
        <form onSubmit={handleVote} className="space-y-2.5">
          {poll.options.map((opt) => (
            <label
              key={opt.id}
              className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                selectedOption === opt.id
                  ? "border-[#8B1111] bg-red-50/50"
                  : "border-[#E2E8F0] hover:bg-slate-50"
              }`}
            >
              <input
                type="radio"
                name={`poll-${poll.id}`}
                value={opt.id}
                checked={selectedOption === opt.id}
                onChange={() => setSelectedOption(opt.id)}
                className="mt-0.5 accent-[#8B1111]"
              />
              <span className="text-sm text-[#1E293B] font-medium leading-snug">
                {opt.label}
              </span>
            </label>
          ))}
          <button
            type="submit"
            disabled={!selectedOption || submitting}
            className="w-full mt-2 py-2.5 px-4 rounded-lg bg-[#8B1111] hover:bg-red-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {submitting ? "Recording Vote..." : "Cast Your Vote"}
          </button>
        </form>
      ) : (
        <div className="space-y-3">
          {poll.options.map((opt) => {
            const pct =
              poll.totalVotes > 0
                ? Math.round((opt.votes / poll.totalVotes) * 100)
                : 0;
            const isChosen = selectedOption === opt.id;
            return (
              <div key={opt.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium text-[#1E293B]">
                  <span className="flex items-center gap-1.5">
                    {isChosen && <CheckCircle2 className="w-3.5 h-3.5 text-[#8B1111]" />}
                    {opt.label}
                  </span>
                  <span className="font-bold text-[#0F172A]">{pct}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isChosen ? "bg-[#8B1111]" : "bg-[#0F172A]/75"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
          <p className="pt-2 text-xs text-slate-500 font-medium">
            Total votes: {poll.totalVotes.toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
}
