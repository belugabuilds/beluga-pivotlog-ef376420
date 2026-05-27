"use client";

import { useState } from "react";
import RunwayTracker from "./components/RunwayTracker";
import WeeklyCheckIn from "./components/WeeklyCheckIn";
import DecisionBoard from "./components/DecisionBoard";

type Tab = "runway" | "journal" | "decision";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("runway");

  const tabs: { id: Tab; label: string; emoji: string }[] = [
    { id: "runway", label: "Runway Tracker", emoji: "📊" },
    { id: "journal", label: "Weekly Check-In", emoji: "📓" },
    { id: "decision", label: "Decision Board", emoji: "🧭" },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800 bg-neutral-900">
        <div className="max-w-4xl mx-auto px-4 py-5">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-2xl font-bold tracking-tight text-white">PivotLog</span>
            <span className="text-xs bg-neutral-800 text-neutral-400 px-2 py-0.5 rounded-full font-medium">Private</span>
          </div>
          <p className="text-sm text-neutral-500">Your private space to track runway, reflect, and decide.</p>
        </div>
      </header>

      <nav className="border-b border-neutral-800 bg-neutral-900 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-neutral-500 hover:text-neutral-300"
                }`}
              >
                <span className="mr-1.5">{tab.emoji}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {activeTab === "runway" && <RunwayTracker />}
        {activeTab === "journal" && <WeeklyCheckIn />}
        {activeTab === "decision" && <DecisionBoard />}
      </main>

      <footer className="border-t border-neutral-800 mt-16">
        <div className="max-w-4xl mx-auto px-4 py-4 text-center text-xs text-neutral-600">
          All data stored locally on your device. Nothing leaves your browser.
        </div>
      </footer>
    </div>
  );
}
