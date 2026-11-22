import React from "react";
import { Plus, Compass } from "lucide-react";
import { CustomActivityForm } from "./CustomActivityForm";
import { ItineraryActivityCard } from "./ItineraryActivityCard";
import type { FerryRoute, ItineraryDay } from "../../types";

interface ItineraryDayCardProps {
  day: import("../types").ItineraryDay;
  isDarkMode: boolean;
  setAddingToDay: React.Dispatch<React.SetStateAction<number | null>>;
  addingToDay: number | null;
  setNewActivityTitle: React.Dispatch<React.SetStateAction<string>>;
  newActivityTitle: string;
  newActivityTime: string;
  setNewActivityTime: React.Dispatch<React.SetStateAction<string>>;
  newActivityLocation: string;
  setNewActivityLocation: React.Dispatch<React.SetStateAction<string>>;
  newActivityNotes: string;
  setNewActivityNotes: React.Dispatch<React.SetStateAction<string>>;
  handleAddCustomActivity: (dayNumber: number) => void;
  handleDragOver: (e: React.DragEvent, dayNumber: number, index: number) => void;
  handleDrop: (e: React.DragEvent, targetDayNumber: number, targetIndex: number) => void;
  handleDragStart: (e: React.DragEvent, dayNumber: number, itemId: string) => void;
  handleDragLeave: () => void;
  ferryRoutes: FerryRoute[];
  onSwapFerry: ((dayNumber: number, itemId: string, ferry: FerryRoute) => void) | undefined;
  handleDeleteItem: (dayNumber: number, itemId: string) => void;
  dragOverTarget: { dayNumber: number; index: number; };
  dayNumber: number | undefined;
  index: number;
}

export function ItineraryDayCard({
  day,
  isDarkMode,
  setAddingToDay,
  addingToDay,
  setNewActivityTitle,
  newActivityTitle,
  newActivityTime,
  setNewActivityTime,
  newActivityLocation,
  setNewActivityLocation,
  newActivityNotes,
  setNewActivityNotes,
  handleAddCustomActivity,
  handleDragOver,
  handleDrop,
  handleDragStart,
  handleDragLeave,
  ferryRoutes,
  onSwapFerry,
  handleDeleteItem,
  dragOverTarget,
  dayNumber,
  index,
}: ItineraryDayCardProps): React.JSX.Element {
const dayItems = day.items;
const isTargetDay = dragOverTarget?.dayNumber === day.dayNumber;
  return (
    <div
              key={day.dayNumber}
              className={`rounded-2xl border transition-all ${
                isDarkMode
                  ? "bg-slate-900/60 border-white/10 shadow-lg"
                  : "bg-white border-slate-200 shadow-sm"
              }`}>
              {/* Day Section Header */}
              <div
                className={`p-4 sm:p-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isDarkMode
                    ? "border-white/10 bg-slate-800/40"
                    : "border-slate-100 bg-slate-50/70"
                }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-sm">
                    {day.dayNumber}
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {day.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {dayItems.length} activities planned for this day
                    </p>
                  </div>
                </div>

                <div className="print:hidden flex items-center gap-2">
                  <button
                    onClick={() => {
                      setAddingToDay(
                        addingToDay === day.dayNumber ? null : day.dayNumber,
                      );
                      setNewActivityTitle("");
                    }}
                    className={`min-h-[40px] px-3 py-1.5 text-xs font-bold rounded-xl border flex items-center gap-1.5 transition-colors ${
                      addingToDay === day.dayNumber
                        ? "bg-teal-600 text-white border-teal-700"
                        : isDarkMode
                          ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-white/10"
                          : "bg-white hover:bg-slate-100 text-slate-700 border-slate-200"
                    }`}>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Custom Stop</span>
                  </button>
                </div>
              </div>

              {/* Inline Custom Activity Form */}
              {addingToDay === day.dayNumber && (
                <CustomActivityForm
              day={day}
              newActivityTitle={newActivityTitle}
              setNewActivityTitle={setNewActivityTitle}
              isDarkMode={isDarkMode}
              newActivityTime={newActivityTime}
              setNewActivityTime={setNewActivityTime}
              newActivityLocation={newActivityLocation}
              setNewActivityLocation={setNewActivityLocation}
              newActivityNotes={newActivityNotes}
              setNewActivityNotes={setNewActivityNotes}
              setAddingToDay={setAddingToDay}
              handleAddCustomActivity={handleAddCustomActivity}
            />
              )}

              {/* Day Items List with Drag-and-Drop Dropzones */}
              <div
                className="p-4 sm:p-5 space-y-3 min-h-[120px]"
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dayItems.length === 0) {
                    handleDragOver(e, day.dayNumber, 0);
                  }
                }}
                onDrop={(e) => {
                  if (dayItems.length === 0) {
                    handleDrop(e, day.dayNumber, 0);
                  }
                }}>
                {dayItems.length === 0 ? (
                  <div
                    className={`py-8 text-center border-2 border-dashed rounded-xl ${
                      isTargetDay
                        ? "border-teal-500 bg-teal-500/10"
                        : "border-slate-300 dark:border-slate-700 text-slate-400"
                    }`}>
                    <Compass className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-xs font-semibold">
                      No activities scheduled for this day.
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Drag an item from another day or click &quot;Add Custom
                      Stop&quot; above.
                    </p>
                  </div>
                ) : (
                  dayItems.map((item, index) => (<ItineraryActivityCard key={item.id}
              item={item}
              handleDragStart={handleDragStart}
              day={day}
              handleDragOver={handleDragOver}
              index={index}
              handleDragLeave={handleDragLeave}
              handleDrop={handleDrop}
              isDarkMode={isDarkMode}
              ferryRoutes={ferryRoutes}
              onSwapFerry={onSwapFerry}
              handleDeleteItem={handleDeleteItem}
            />))
                )}

                {/* Dropzone at the end of the day list to allow dropping as the last item */}
                <div
                  onDragOver={(e) =>
                    handleDragOver(e, day.dayNumber, dayItems.length)
                  }
                  onDrop={(e) => handleDrop(e, day.dayNumber, dayItems.length)}
                  className={`h-4 rounded transition-all ${
                    dragOverTarget?.dayNumber === day.dayNumber &&
                    dragOverTarget?.index === dayItems.length
                      ? "bg-teal-500/20 border-2 border-dashed border-teal-500 h-10 flex items-center justify-center text-teal-500 text-xs font-bold"
                      : ""
                  }`}>
                  {dragOverTarget?.dayNumber === day.dayNumber &&
                    dragOverTarget?.index === dayItems.length && (
                      <span>Drop here at end of Day {day.dayNumber}</span>
                    )}
                </div>
              </div>
            </div>
  );
}
