import React from "react";
import { GripVertical, Clock, MapPin, Trash2 } from "lucide-react";
import { FerryDisruptionNotice } from "./FerryDisruptionNotice";
import type { FerryRoute, ItineraryDay, ItineraryItem } from "../../types";

interface ItineraryActivityCardProps {
  item: ItineraryItem;
  handleDragStart: (e: React.DragEvent, dayNumber: number, itemId: string) => void;
  day: import("../types").ItineraryDay;
  handleDragOver: (e: React.DragEvent, dayNumber: number, index: number) => void;
  index: number;
  handleDragLeave: () => void;
  handleDrop: (e: React.DragEvent, targetDayNumber: number, targetIndex: number) => void;
  isDarkMode: boolean;
  ferryRoutes: FerryRoute[];
  onSwapFerry: ((dayNumber: number, itemId: string, ferry: FerryRoute) => void) | undefined;
  handleDeleteItem: (dayNumber: number, itemId: string) => void;
}

export function ItineraryActivityCard({
  item,
  handleDragStart,
  day,
  handleDragOver,
  index,
  handleDragLeave,
  handleDrop,
  isDarkMode,
  ferryRoutes,
  onSwapFerry,
  handleDeleteItem,
}: ItineraryActivityCardProps): React.JSX.Element {
const isDraggingThis = draggedItem?.itemId === item.id;
const isOverSlot =
                      dragOverTarget?.dayNumber === day.dayNumber &&
                      dragOverTarget?.index === index;
  return (
    <div key={item.id} className="relative">
                        {/* Drag target indicator line before item */}
                        {isOverSlot && (
                          <div className="h-1.5 w-full bg-teal-500 rounded-full my-1 animate-pulse" />
                        )}

                        <div
                          draggable
                          onDragStart={(e) =>
                            handleDragStart(e, day.dayNumber, item.id)
                          }
                          onDragOver={(e) =>
                            handleDragOver(e, day.dayNumber, index)
                          }
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, day.dayNumber, index)}
                          className={`p-3.5 sm:p-4 rounded-xl border transition-all flex items-start gap-3 select-none ${
                            isDraggingThis
                              ? "opacity-40 scale-[0.99] border-dashed border-teal-500"
                              : isDarkMode
                                ? "bg-slate-800/80 hover:bg-slate-800 border-white/5"
                                : "bg-slate-50 hover:bg-slate-100/80 border-slate-200"
                          }`}>
                          {/* Drag Handle */}
                          <div
                            className="print:hidden min-h-[44px] flex items-center justify-center cursor-grab active:cursor-grabbing text-slate-400 hover:text-teal-500 transition-colors shrink-0 -ml-1"
                            title="Drag to reorder activity">
                            <GripVertical className="w-5 h-5" />
                          </div>

                          {/* Image thumbnail if attraction */}
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-16 h-16 rounded-lg object-cover shrink-0 hidden sm:block border border-slate-200 dark:border-slate-700"
                              loading="lazy"
                            />
                          )}

                          {/* Item Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {/* Category Badge */}
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                                  item.isFerry
                                    ? "bg-blue-500/20 text-blue-600 dark:text-blue-300 border border-blue-500/30"
                                    : item.category === "beach"
                                      ? "bg-teal-500/20 text-teal-600 dark:text-teal-300 border border-teal-500/30"
                                      : item.category === "landmark"
                                        ? "bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30"
                                        : "bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30"
                                }`}>
                                {item.badge || item.category}
                              </span>

                              {/* Time Tag */}
                              <span className="flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-300">
                                <Clock className="w-3.5 h-3.5 text-teal-500" />
                                {item.time}
                              </span>

                              {item.cost && (
                                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                  {item.cost}
                                </span>
                              )}
                            </div>

                            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-1">
                              {item.title}
                            </h3>

                            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">{item.location}</span>
                            </div>

                            {/* Live Maritime Disruption Warning on Ferry Cards */}
                            <FerryDisruptionNotice item={item} dayNumber={day.dayNumber} ferryRoutes={ferryRoutes} onSwapFerry={onSwapFerry} />

                            {item.notes && (
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 italic">
                                {item.notes}
                              </p>
                            )}
                          </div>

                          {/* Delete Item Button */}
                          <div className="print:hidden shrink-0">
                            <button
                              onClick={() =>
                                handleDeleteItem(day.dayNumber, item.id)
                              }
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                              title="Remove activity from day"
                              aria-label={`Remove ${item.title}`}>
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
  );
}
