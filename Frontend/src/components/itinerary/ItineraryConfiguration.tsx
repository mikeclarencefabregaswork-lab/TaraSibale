import React from "react";
import { AnimatedSurface } from "../SurfacePresence";
import { Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import type { Attraction, FerryRoute } from "../../types";

interface ItineraryConfigurationProps {
  isDarkMode: boolean;
  setShowConfigDrawer: React.Dispatch<React.SetStateAction<boolean>>;
  setTripDays: React.Dispatch<React.SetStateAction<number>>;
  tripDays: number;
  selectedArrivalFerryId: string;
  setSelectedArrivalFerryId: React.Dispatch<React.SetStateAction<string>>;
  arrivalFerries: FerryRoute[];
  selectedDepartureFerryId: string;
  setSelectedDepartureFerryId: React.Dispatch<React.SetStateAction<string>>;
  departureFerries: FerryRoute[];
  selectedAttractionIds: Set<string>;
  attractions: Attraction[];
  selectAllAttractions: () => void;
  clearSelectedAttractions: () => void;
  toggleAttractionSelection: (id: string) => void;
  handleGenerateItinerary: (numDays?: number) => void;
}

export function ItineraryConfiguration({
  isDarkMode,
  setShowConfigDrawer,
  setTripDays,
  tripDays,
  selectedArrivalFerryId,
  setSelectedArrivalFerryId,
  arrivalFerries,
  selectedDepartureFerryId,
  setSelectedDepartureFerryId,
  departureFerries,
  selectedAttractionIds,
  attractions,
  selectAllAttractions,
  clearSelectedAttractions,
  toggleAttractionSelection,
  handleGenerateItinerary,
}: ItineraryConfigurationProps): React.JSX.Element {

  return (
    <AnimatedSurface
          className={`print:hidden p-6 rounded-2xl border transition-all animate-fadeIn ${
            isDarkMode
              ? "bg-[#0b2d40] border-white/10"
              : "bg-slate-50 border-slate-200"
          }`}>
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-teal-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Customize Itinerary Generation
              </h2>
            </div>
            <button
              onClick={() => setShowConfigDrawer(false)}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline">
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Trip Duration */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                1. Trip Length
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setTripDays(num)}
                    className={`min-h-[44px] py-2 px-1 rounded-xl text-xs font-bold text-center border transition-all ${
                      tripDays === num
                        ? "bg-teal-600 text-white border-teal-700 shadow-sm"
                        : isDarkMode
                          ? "bg-slate-800 text-slate-300 border-white/10 hover:bg-slate-700"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}>
                    {num} {num === 1 ? "Day" : "Days"}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                {tripDays === 1 &&
                  "Express day-trip catching the morning ferry and afternoon return."}
                {tripDays === 2 &&
                  "Weekend escape with one night stay in Poblacion."}
                {tripDays === 3 &&
                  "Recommended! Full island circuit including cliffs and coral reefs."}
                {tripDays === 4 &&
                  "Complete adventure exploring quiet caves, hikes, and all 9 barangays."}
              </p>
            </div>

            {/* Ferry Coordination */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                2. Ferry Arrival & Departure
              </label>
              <div className="space-y-2">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                    Arrival Ferry to Sibale:
                  </span>
                  <select
                    value={selectedArrivalFerryId}
                    onChange={(e) => setSelectedArrivalFerryId(e.target.value)}
                    className={`w-full min-h-[40px] px-3 py-1.5 text-xs rounded-xl border font-medium ${
                      isDarkMode
                        ? "bg-slate-800 border-white/10 text-white"
                        : "bg-white border-slate-200 text-slate-900"
                    }`}>
                    {arrivalFerries.map((ferry) => (
                      <option key={ferry.id} value={ferry.id}>
                        {ferry.boatName} ({ferry.origin.split(" ")[0]} ➔ Sibale
                        @ {ferry.departureTime})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                    Departure Return Boat:
                  </span>
                  <select
                    value={selectedDepartureFerryId}
                    onChange={(e) =>
                      setSelectedDepartureFerryId(e.target.value)
                    }
                    className={`w-full min-h-[40px] px-3 py-1.5 text-xs rounded-xl border font-medium ${
                      isDarkMode
                        ? "bg-slate-800 border-white/10 text-white"
                        : "bg-white border-slate-200 text-slate-900"
                    }`}>
                    {departureFerries.map((ferry) => (
                      <option key={ferry.id} value={ferry.id}>
                        {ferry.boatName} (Sibale ➔{" "}
                        {ferry.destination.split(" ")[0]} @{" "}
                        {ferry.departureTime})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Attractions Checklist Picker */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  3. Places to Visit ({selectedAttractionIds.size}/
                  {attractions.length})
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={selectAllAttractions}
                    className="text-[10px] font-bold text-teal-600 dark:text-teal-400 hover:underline">
                    All
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={clearSelectedAttractions}
                    className="text-[10px] font-bold text-slate-400 hover:underline">
                    Clear
                  </button>
                </div>
              </div>

              <div
                className={`max-h-40 overflow-y-auto rounded-xl p-2 border space-y-1 ${
                  isDarkMode
                    ? "bg-slate-800/80 border-white/10"
                    : "bg-white border-slate-200"
                }`}>
                {attractions.map((att) => {
                  const isChecked = selectedAttractionIds.has(att.id);
                  return (
                    <label
                      key={att.id}
                      className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-500/10 cursor-pointer text-xs select-none">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleAttractionSelection(att.id)}
                        className="rounded border-slate-400 text-teal-600 focus:ring-teal-500"
                      />
                      <span
                        className={`truncate flex-1 ${isChecked ? "font-semibold text-slate-900 dark:text-white" : "text-slate-500"}`}>
                        {att.name}
                      </span>
                      <span className="text-[10px] text-slate-400 uppercase font-mono">
                        {att.category}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Generator Action */}
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                Auto-generation respects boat schedules and groups nearby sights
                smoothly.
              </span>
            </div>
            <button
              onClick={() => handleGenerateItinerary(tripDays)}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-sm flex items-center justify-center gap-2 transition-all">
              <RefreshCw className="w-4 h-4" />
              <span>Regenerate {tripDays}-Day Schedule</span>
            </button>
          </div>
        </AnimatedSurface>
  );
}
