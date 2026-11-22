import React from "react";
import { Sparkles, ChevronUp, ChevronDown, Check, Share2, Printer } from "lucide-react";
import type { ItineraryDay } from "../../types";

interface ItineraryToolbarProps {
  totalStops: number;
  days: ItineraryDay[];
  setShowConfigDrawer: React.Dispatch<React.SetStateAction<boolean>>;
  showConfigDrawer: boolean;
  isDarkMode: boolean;
  handleCopySummary: () => Promise<void>;
  copiedNotification: boolean;
  handlePrint: () => void;
}

export function ItineraryToolbar({
  totalStops,
  days,
  setShowConfigDrawer,
  showConfigDrawer,
  isDarkMode,
  handleCopySummary,
  copiedNotification,
  handlePrint,
}: ItineraryToolbarProps): React.JSX.Element {

  return (
    <div className="print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
      <div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
            Interactive Planner
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {totalStops} Planned Stops across {days.length} Days
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-1 text-slate-900 dark:text-white">
          Travel Itinerary Builder
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          Auto-generate and drag-and-drop activities between days based on
          Sibale ferry arrivals and iconic spots.
        </p>
      </div>

      {/* Action Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          onClick={() => setShowConfigDrawer((prev) => !prev)}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border transition-all ${showConfigDrawer
              ? "bg-teal-600 text-white border-teal-700 shadow-sm"
              : isDarkMode
                ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-white/10"
                : "bg-white hover:bg-slate-50 text-slate-800 border-slate-200 shadow-sm"
            }`}>
          <Sparkles className="w-4 h-4 text-teal-400" />
          <span>Customize & Auto-Generate</span>
          {showConfigDrawer ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        <button
          onClick={handleCopySummary}
          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-colors ${copiedNotification
              ? "bg-emerald-600 text-white border-emerald-700"
              : isDarkMode
                ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-white/10"
                : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
            }`}
          title="Copy Itinerary Text Summary">
          {copiedNotification ? (
            <Check className="w-4 h-4" />
          ) : (
            <Share2 className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">
            {copiedNotification ? "Copied!" : "Share"}
          </span>
        </button>

        <button
          onClick={handlePrint}
          className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-2 shadow-sm transition-all"
          title="Export Clean Printable PDF / Document">
          <Printer className="w-4 h-4" />
          <span>Print / PDF</span>
        </button>
      </div>
    </div>
  );
}
