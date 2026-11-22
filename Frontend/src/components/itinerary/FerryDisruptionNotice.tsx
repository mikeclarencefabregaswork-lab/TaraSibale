import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { findAlternativeFerry } from "../../itinerary";
import type { FerryRoute, ItineraryItem } from "../../types";

interface FerryDisruptionNoticeProps { item: ItineraryItem; dayNumber: number; ferryRoutes: FerryRoute[]; onSwapFerry?: (day: number, itemId: string, ferry: FerryRoute) => void; }

export function FerryDisruptionNotice({ item, dayNumber, ferryRoutes, onSwapFerry }: FerryDisruptionNoticeProps): React.JSX.Element | null {
                              if (!item.isFerry || !item.ferryId) return null;
                              const matchedRoute = ferryRoutes.find(
                                (f) => f.id === item.ferryId,
                              );
                              if (
                                !matchedRoute ||
                                (matchedRoute.status !== "CANCELLED_SEA" &&
                                  matchedRoute.status !== "DELAYED")
                              )
                                return null;

                              const isCancelled =
                                matchedRoute.status === "CANCELLED_SEA";
                              const altRoute = findAlternativeFerry(ferryRoutes, matchedRoute);

                              return (
                                <div
                                  className={`mt-2 p-2.5 rounded-xl border text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 ${
                                    isCancelled
                                      ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                                      : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                                  }`}>
                                  <div className="flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    <div>
                                      <span className="font-bold">
                                        {isCancelled
                                          ? "Trip Cancelled"
                                          : "Schedule Delayed"}
                                        :
                                      </span>{" "}
                                      <span>
                                        {matchedRoute.advisoryReason ||
                                          "Weather advisory in effect."}
                                      </span>
                                    </div>
                                  </div>

                                  {altRoute && onSwapFerry && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onSwapFerry(
                                          dayNumber,
                                          item.id,
                                          altRoute,
                                        )
                                      }
                                      className={`px-3 py-1.5 rounded-lg text-xs font-black shrink-0 flex items-center gap-1.5 shadow-sm transition-all ${
                                        isCancelled
                                          ? "bg-rose-600 hover:bg-rose-500 text-white"
                                          : "bg-amber-500 hover:bg-amber-400 text-slate-950"
                                      }`}>
                                      <RefreshCw className="w-3 h-3" />
                                      <span>Swap to {altRoute.boatName}</span>
                                    </button>
                                  )}
                                </div>
                              );
                            }
