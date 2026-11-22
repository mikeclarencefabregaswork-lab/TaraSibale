import React from "react";

import type { ItineraryDay } from "../../types";

interface CustomActivityFormProps {
  day: import("../types").ItineraryDay;
  newActivityTitle: string;
  setNewActivityTitle: React.Dispatch<React.SetStateAction<string>>;
  isDarkMode: boolean;
  newActivityTime: string;
  setNewActivityTime: React.Dispatch<React.SetStateAction<string>>;
  newActivityLocation: string;
  setNewActivityLocation: React.Dispatch<React.SetStateAction<string>>;
  newActivityNotes: string;
  setNewActivityNotes: React.Dispatch<React.SetStateAction<string>>;
  setAddingToDay: React.Dispatch<React.SetStateAction<number | null>>;
  handleAddCustomActivity: (dayNumber: number) => void;
}

export function CustomActivityForm({
  day,
  newActivityTitle,
  setNewActivityTitle,
  isDarkMode,
  newActivityTime,
  setNewActivityTime,
  newActivityLocation,
  setNewActivityLocation,
  newActivityNotes,
  setNewActivityNotes,
  setAddingToDay,
  handleAddCustomActivity,
}: CustomActivityFormProps): React.JSX.Element {

  return (
    <div className="print:hidden p-4 m-4 rounded-xl border border-teal-500/30 bg-teal-500/5 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                    Add New Activity to Day {day.dayNumber}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                        Activity Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Early Morning Island Coffee"
                        value={newActivityTitle}
                        onChange={(e) => setNewActivityTitle(e.target.value)}
                        className={`w-full min-h-[38px] px-3 py-1 text-xs rounded-lg border ${
                          isDarkMode
                            ? "bg-slate-800 border-white/10 text-white"
                            : "bg-white border-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                        Time & Location
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="time"
                          value={newActivityTime}
                          onChange={(e) => setNewActivityTime(e.target.value)}
                          className={`w-28 min-h-[38px] px-2 py-1 text-xs rounded-lg border ${
                            isDarkMode
                              ? "bg-slate-800 border-white/10 text-white"
                              : "bg-white border-slate-200"
                          }`}
                        />
                        <input
                          type="text"
                          placeholder="Location"
                          value={newActivityLocation}
                          onChange={(e) =>
                            setNewActivityLocation(e.target.value)
                          }
                          className={`flex-1 min-h-[38px] px-2 py-1 text-xs rounded-lg border ${
                            isDarkMode
                              ? "bg-slate-800 border-white/10 text-white"
                              : "bg-white border-slate-200"
                          }`}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                        Notes / Reminders
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Bring extra cash and dry bag"
                        value={newActivityNotes}
                        onChange={(e) => setNewActivityNotes(e.target.value)}
                        className={`w-full min-h-[38px] px-3 py-1 text-xs rounded-lg border ${
                          isDarkMode
                            ? "bg-slate-800 border-white/10 text-white"
                            : "bg-white border-slate-200"
                        }`}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      onClick={() => setAddingToDay(null)}
                      className="px-3 py-1 text-xs font-semibold text-slate-500 hover:text-slate-700">
                      Cancel
                    </button>
                    <button
                      onClick={() => handleAddCustomActivity(day.dayNumber)}
                      className="px-4 py-1.5 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-lg">
                      Save Stop
                    </button>
                  </div>
                </div>
  );
}
