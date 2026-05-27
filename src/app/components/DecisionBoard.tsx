"use client";

import { useState, useEffect } from "react";

interface PathData {
  pros: string;
  cons: string;
  emotional: string;
}

interface DecisionData {
  context: string;
  pivot: PathData;
  persist: PathData;
  exit: PathData;
  lastUpdated: number | null;
}

const STORAGE_KEY = "pivotlog_decision";

const defaultPathData: PathData = { pros: "", cons: "", emotional: "" };

const defaultData: DecisionData = {
  context: "",
  pivot: { ...defaultPathData },
  persist: { ...defaultPathData },
  exit: { ...defaultPathData },
  lastUpdated: null,
};

const PATHS: { id: keyof Omit<DecisionData, "context" | "lastUpdated">; label: string; emoji: string; color: string; borderColor: string; tagColor: string }[] = [
  { id: "pivot", label: "Pivot", emoji: "🔄", color: "bg-blue-500/10", borderColor: "border-blue-500/30", tagColor: "bg-blue-500/20 text-blue-400" },
  { id: "persist", label: "Persist", emoji: "💪", color: "bg-emerald-500/10", borderColor: "border-emerald-500/30", tagColor: "bg-emerald-500/20 text-emerald-400" },
  { id: "exit", label: "Exit", emoji: "🚪", color: "bg-orange-500/10", borderColor: "border-orange-500/30", tagColor: "bg-orange-500/20 text-orange-400" },
];

export default function DecisionBoard() {
  const [data, setData] = useState<DecisionData>(defaultData);
  const [saved, setSaved] = useState(false);
  const [printMode, setPrintMode] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setData(JSON.parse(raw));
    } catch {}
  }, []);

  const handleContextChange = (value: string) => {
    setData((prev) => ({ ...prev, context: value }));
    setSaved(false);
  };

  const handlePathChange = (
    path: keyof Omit<DecisionData, "context" | "lastUpdated">,
    field: keyof PathData,
    value: string
  ) => {
    setData((prev) => ({
      ...prev,
      [path]: { ...prev[path], [field]: value },
    }));
    setSaved(false);
  };

  const handleSave = () => {
    try {
      const updated = { ...data, lastUpdated: Date.now() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setData(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
  };

  const handlePrint = () => {
    setPrintMode(true);
    setTimeout(() => {
      window.print();
      setPrintMode(false);
    }, 100);
  };

  const handleClear = () => {
    if (!confirm("Clear all decision board data? This cannot be undone.")) return;
    setData(defaultData);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  };

  if (printMode) {
    return (
      <div className="p-8 max-w-3xl mx-auto text-black bg-white">
        <h1 className="text-2xl font-bold mb-2">PivotLog — Decision Framework</h1>
        {data.lastUpdated && (
          <p className="text-sm text-gray-500 mb-6">Last updated: {new Date(data.lastUpdated).toLocaleDateString()}</p>
        )}
        {data.context && (
          <div className="mb-6">
            <h2 className="font-semibold text-gray-700 mb-1">Situation Summary</h2>
            <p className="text-sm text-gray-800 whitespace-pre-wrap border border-gray-200 rounded p-3">{data.context}</p>
          </div>
        )}
        {PATHS.map((path) => (
          <div key={path.id} className="mb-6">
            <h2 className="font-bold text-lg mb-2">{path.emoji} {path.label}</h2>
            <div className="grid grid-cols-3 gap-4">
              {(["pros", "cons", "emotional"] as (keyof PathData)[]).map((field) => (
                <div key={field} className="border border-gray-200 rounded p-3">
                  <p className="text-xs font-semibold uppercase text-gray-500 mb-1">
                    {field === "emotional" ? "Emotional Readiness" : field === "pros" ? "Pros" : "Cons"}
                  </p>
                  <p className="text-sm text-gray-800 whitespace-pre-wrap">{data[path.id][field] || "—"}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Decision Framework Board</h2>
        <p className="text-sm text-neutral-500">Map out your three paths. Think clearly before deciding.</p>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
        <label className="block text-sm font-medium text-neutral-300 mb-3">
          <span className="text-neutral-500 text-xs uppercase tracking-wide block mb-1">Situation Summary</span>
          Briefly describe where you are right now. What's the real decision you're facing?
        </label>
        <textarea
          rows={3}
          placeholder="e.g. 'We've been at this 8 months. Revenue is $400/mo, burn is $3k/mo. I have 4 months left. The product works but growth is stuck. I feel exhausted but not ready to quit...' "
          value={data.context}
          onChange={(e) => handleContextChange(e.target.value)}
          className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed"
        />
      </div>

      <div className="grid grid-cols-1 gap-5">
        {PATHS.map((path) => (
          <div key={path.id} className={`border rounded-xl p-5 ${path.color} ${path.borderColor}`}>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-lg">{path.emoji}</span>
              <span className={`text-sm font-bold px-2.5 py-0.5 rounded-full ${path.tagColor}`}>{path.label}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-400 uppercase tracking-wide mb-2">Pros</label>
                <textarea
                  rows={4}
                  placeholder="What speaks in favor of this path?"
                  value={data[path.id].pros}
                  onChange={(e) => handlePathChange(path.id, "pros", e.target.value)}
                  className="w-full bg-neutral-900/60 border border-neutral-700/50 rounded-lg px-3 py-2.5 text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-400 uppercase tracking-wide mb-2">Cons</label>
                <textarea
                  rows={4}
                  placeholder="What makes this path risky or painful?"
                  value={data[path.id].cons}
                  onChange={(e) => handlePathChange(path.id, "cons", e.target.value)}
                  className="w-full bg-neutral-900/60 border border-neutral-700/50 rounded-lg px-3 py-2.5 text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-400 uppercase tracking-wide mb-2">Emotional Readiness</label>
                <textarea
                  rows={4}
                  placeholder="Honestly, how ready are you for this? What do you feel when you imagine doing it?"
                  value={data[path.id].emotional}
                  onChange={(e) => handlePathChange(path.id, "emotional", e.target.value)}
                  className="w-full bg-neutral-900/60 border border-neutral-700/50 rounded-lg px-3 py-2.5 text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
        <p className="text-xs text-neutral-500 uppercase tracking-wide mb-3">After filling this out, ask yourself:</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { q: "Which path has more clarity?", hint: "Not which is easiest — which do you understand best?" },
            { q: "Which path keeps you in alignment?", hint: "With your values, your health, your life outside work." },
            { q: "What would you choose if no one was watching?", hint: "Strip away expectation and ego. What's true?" },
          ].map((item) => (
            <div key={item.q} className="bg-neutral-800 rounded-lg p-3">
              <p className="text-sm font-medium text-neutral-200 mb-1">{item.q}</p>
              <p className="text-xs text-neutral-500">{item.hint}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-3">
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-sm rounded-lg transition-colors"
          >
            🖨️ Print Summary
          </button>
          <button
            onClick={handleClear}
            className="px-4 py-2.5 bg-neutral-800 hover:bg-red-900/40 text-neutral-500 hover:text-red-400 text-sm rounded-lg transition-colors"
          >
            Clear All
          </button>
        </div>
        <div className="flex items-center gap-3">
          {data.lastUpdated && (
            <p className="text-xs text-neutral-600">Last saved {new Date(data.lastUpdated).toLocaleDateString()}</p>
          )}
          <button
            onClick={handleSave}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              saved ? "bg-emerald-600 text-white" : "bg-indigo-600 hover:bg-indigo-500 text-white"
            }`}
          >
            {saved ? "✓ Saved" : "Save Board"}
          </button>
        </div>
      </div>
    </div>
  );
}
