"use client";

import { useState, useEffect } from "react";

interface CheckInEntry {
  id: string;
  timestamp: number;
  answers: Record<string, string>;
}

const STORAGE_KEY = "pivotlog_journal";

const PROMPTS = [
  { id: "worked", question: "What worked this week?", placeholder: "Even small wins count. A conversation, a decision, a moment of clarity..." },
  { id: "drained", question: "What drained you?", placeholder: "What felt like pushing a boulder uphill? What made you doubt yourself?" },
  { id: "learned", question: "What did you learn about your business or yourself?", placeholder: "Any signal — from customers, the market, or your own reactions..." },
  { id: "advice", question: "What would you tell yourself 6 months ago?", placeholder: "Hindsight is data. What truth are you sitting with?" },
  { id: "nextweek", question: "What's the one thing that matters most next week?", placeholder: "Just one. What needle actually moves the dial?" },
];

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

export default function WeeklyCheckIn() {
  const [entries, setEntries] = useState<CheckInEntry[]>([]);
  const [currentAnswers, setCurrentAnswers] = useState<Record<string, string>>({});
  const [view, setView] = useState<"write" | "history">("write");
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setEntries(JSON.parse(raw));
    } catch {}
  }, []);

  const saveEntries = (updated: CheckInEntry[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleAnswerChange = (id: string, value: string) => {
    setCurrentAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const hasAnyContent = Object.values(currentAnswers).some((v) => v.trim().length > 0);

  const handleSubmit = () => {
    if (!hasAnyContent) return;
    const entry: CheckInEntry = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      answers: { ...currentAnswers },
    };
    const updated = [entry, ...entries];
    setEntries(updated);
    saveEntries(updated);
    setCurrentAnswers({});
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setView("history");
    }, 1500);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Delete this entry? This cannot be undone.")) return;
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    saveEntries(updated);
    if (expandedEntry === id) setExpandedEntry(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Weekly Check-In</h2>
        <p className="text-sm text-neutral-500">A short, honest reflection. No one else will see this.</p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setView("write")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            view === "write" ? "bg-indigo-600 text-white" : "bg-neutral-800 text-neutral-400 hover:text-neutral-200"
          }`}
        >
          ✏️ New Entry
        </button>
        <button
          onClick={() => setView("history")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
            view === "history" ? "bg-indigo-600 text-white" : "bg-neutral-800 text-neutral-400 hover:text-neutral-200"
          }`}
        >
          📚 Past Entries
          {entries.length > 0 && (
            <span className="bg-neutral-700 text-neutral-300 text-xs px-1.5 py-0.5 rounded-full">{entries.length}</span>
          )}
        </button>
      </div>

      {view === "write" && (
        <div className="space-y-5">
          {PROMPTS.map((prompt, i) => (
            <div key={prompt.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
              <label className="block text-sm font-medium text-neutral-200 mb-3">
                <span className="text-indigo-500 mr-2 text-xs font-bold uppercase tracking-wide">Q{i + 1}</span>
                {prompt.question}
              </label>
              <textarea
                rows={3}
                placeholder={prompt.placeholder}
                value={currentAnswers[prompt.id] || ""}
                onChange={(e) => handleAnswerChange(prompt.id, e.target.value)}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed"
              />
            </div>
          ))}

          <div className="flex justify-between items-center">
            <p className="text-xs text-neutral-600">Entry will be saved with today's date and time.</p>
            <button
              onClick={handleSubmit}
              disabled={!hasAnyContent}
              className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                saved
                  ? "bg-emerald-600 text-white"
                  : hasAnyContent
                  ? "bg-indigo-600 hover:bg-indigo-500 text-white"
                  : "bg-neutral-800 text-neutral-600 cursor-not-allowed"
              }`}
            >
              {saved ? "✓ Entry Saved" : "Save Entry"}
            </button>
          </div>
        </div>
      )}

      {view === "history" && (
        <div className="space-y-4">
          {entries.length === 0 ? (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-10 text-center">
              <p className="text-neutral-500 text-sm">No entries yet.</p>
              <p className="text-neutral-600 text-xs mt-1">Your first check-in will appear here.</p>
              <button
                onClick={() => setView("write")}
                className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg transition-colors"
              >
                Start your first check-in
              </button>
            </div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
                <div
                  className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-neutral-800/50 transition-colors"
                  onClick={() => setExpandedEntry(expandedEntry === entry.id ? null : entry.id)}
                >
                  <div>
                    <p className="text-sm font-medium text-neutral-200">{formatDate(entry.timestamp)}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">{formatTime(entry.timestamp)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-neutral-600">
                      {Object.values(entry.answers).filter((v) => v.trim()).length}/{PROMPTS.length} answered
                    </span>
                    <span className="text-neutral-500 text-xs">{expandedEntry === entry.id ? "▲" : "▼"}</span>
                  </div>
                </div>

                {expandedEntry === entry.id && (
                  <div className="px-5 pb-5 border-t border-neutral-800">
                    <div className="space-y-4 mt-4">
                      {PROMPTS.map((prompt, i) =>
                        entry.answers[prompt.id]?.trim() ? (
                          <div key={prompt.id}>
                            <p className="text-xs text-indigo-500 font-bold uppercase tracking-wide mb-1">Q{i + 1} — {prompt.question}</p>
                            <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">{entry.answers[prompt.id]}</p>
                          </div>
                        ) : null
                      )}
                    </div>
                    <div className="mt-5 pt-4 border-t border-neutral-800 flex justify-end">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(entry.id); }}
                        className="text-xs text-red-500 hover:text-red-400 transition-colors"
                      >
                        Delete entry
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
