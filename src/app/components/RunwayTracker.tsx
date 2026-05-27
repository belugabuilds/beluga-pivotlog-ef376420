"use client";

import { useState, useEffect } from "react";

interface RunwayData {
  savings: string;
  monthlyIncome: string;
  monthlyExpenses: string;
}

const STORAGE_KEY = "pivotlog_runway";

const defaultData: RunwayData = {
  savings: "",
  monthlyIncome: "",
  monthlyExpenses: "",
};

function parseNum(val: string): number {
  const n = parseFloat(val.replace(/,/g, ""));
  return isNaN(n) ? 0 : n;
}

function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export default function RunwayTracker() {
  const [data, setData] = useState<RunwayData>(defaultData);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setData(JSON.parse(raw));
    } catch {}
  }, []);

  const savings = parseNum(data.savings);
  const income = parseNum(data.monthlyIncome);
  const expenses = parseNum(data.monthlyExpenses);
  const burnRate = expenses - income;
  const runway = burnRate > 0 ? savings / burnRate : burnRate < 0 ? Infinity : 0;

  const handleChange = (field: keyof RunwayData, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
  };

  const getRunwayColor = () => {
    if (runway === Infinity) return "text-emerald-400";
    if (runway >= 6) return "text-emerald-400";
    if (runway >= 3) return "text-yellow-400";
    return "text-red-400";
  };

  const getRunwayLabel = () => {
    if (runway === Infinity) return "Cash flow positive ✓";
    if (runway === 0 && burnRate === 0) return "Enter your numbers above";
    return `${runway.toFixed(1)} months`;
  };

  const getRunwayStatus = () => {
    if (runway === Infinity) return { label: "Profitable", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" };
    if (runway >= 6) return { label: "Comfortable", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" };
    if (runway >= 3) return { label: "Caution", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" };
    if (runway > 0) return { label: "Critical", color: "bg-red-500/20 text-red-400 border-red-500/30" };
    return { label: "—", color: "bg-neutral-800 text-neutral-500 border-neutral-700" };
  };

  const status = getRunwayStatus();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Runway Tracker</h2>
        <p className="text-sm text-neutral-500">Know exactly how long you can keep going at your current burn rate.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
          <label className="block text-xs font-medium text-neutral-400 mb-2 uppercase tracking-wide">Current Savings / Cash</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">$</span>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={data.savings}
              onChange={(e) => handleChange("savings", e.target.value)}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg pl-7 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-neutral-600"
            />
          </div>
          <p className="text-xs text-neutral-600 mt-1.5">Total money available to you</p>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
          <label className="block text-xs font-medium text-neutral-400 mb-2 uppercase tracking-wide">Monthly Income</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">$</span>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={data.monthlyIncome}
              onChange={(e) => handleChange("monthlyIncome", e.target.value)}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg pl-7 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-neutral-600"
            />
          </div>
          <p className="text-xs text-neutral-600 mt-1.5">Revenue, freelance, side income</p>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
          <label className="block text-xs font-medium text-neutral-400 mb-2 uppercase tracking-wide">Monthly Expenses</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">$</span>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={data.monthlyExpenses}
              onChange={(e) => handleChange("monthlyExpenses", e.target.value)}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg pl-7 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-neutral-600"
            />
          </div>
          <p className="text-xs text-neutral-600 mt-1.5">All personal + business costs</p>
        </div>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-xs text-neutral-500 uppercase tracking-wide mb-2">Monthly Burn Rate</p>
            <p className={`text-2xl font-bold ${burnRate > 0 ? "text-red-400" : burnRate < 0 ? "text-emerald-400" : "text-neutral-500"}`}>
              {burnRate === 0 && (savings === 0 && income === 0 && expenses === 0)
                ? "—"
                : burnRate >= 0
                ? formatCurrency(burnRate)
                : `+${formatCurrency(Math.abs(burnRate))}`}
            </p>
            <p className="text-xs text-neutral-600 mt-1">{burnRate > 0 ? "spending more than earning" : burnRate < 0 ? "earning more than spending" : ""}</p>
          </div>

          <div className="text-center border-x border-neutral-800">
            <p className="text-xs text-neutral-500 uppercase tracking-wide mb-2">Runway Remaining</p>
            <p className={`text-2xl font-bold ${getRunwayColor()}`}>{getRunwayLabel()}</p>
            <p className="text-xs text-neutral-600 mt-1">at current burn rate</p>
          </div>

          <div className="text-center">
            <p className="text-xs text-neutral-500 uppercase tracking-wide mb-2">Status</p>
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${status.color}`}>
              {status.label}
            </span>
          </div>
        </div>
      </div>

      {runway > 0 && runway !== Infinity && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
          <p className="text-xs text-neutral-500 uppercase tracking-wide mb-3">Runway Timeline</p>
          <div className="relative h-3 bg-neutral-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                runway >= 6 ? "bg-emerald-500" : runway >= 3 ? "bg-yellow-500" : "bg-red-500"
              }`}
              style={{ width: `${Math.min((runway / 12) * 100, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-neutral-600 mt-1.5">
            <span>Now</span>
            <span>3 mo</span>
            <span>6 mo</span>
            <span>12 mo</span>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            saved
              ? "bg-emerald-600 text-white"
              : "bg-indigo-600 hover:bg-indigo-500 text-white"
          }`}
        >
          {saved ? "✓ Saved" : "Save Numbers"}
        </button>
      </div>
    </div>
  );
}
