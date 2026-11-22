import { ItineraryDayCard } from "./itinerary/ItineraryDayCard";
import { ItineraryActivityCard } from "./itinerary/ItineraryActivityCard";
import { FerryDisruptionNotice } from "./itinerary/FerryDisruptionNotice";
import { CustomActivityForm } from "./itinerary/CustomActivityForm";
import { ItineraryConfiguration } from "./itinerary/ItineraryConfiguration";
import { AnimatedSurface, SurfacePresence } from "./SurfacePresence";
import { toast } from "../toastStore";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  GripVertical,
  MapPin,
  Plus,
  Printer,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import React, { useCallback, useEffect, useMemo, useId, useState } from "react";
import {
  Accommodation,
  Attraction,
  FerryRoute,
  ItineraryItem,
} from "../types";
import { useSavedState } from "../userState";
import { generateItinerary, moveItineraryItem, findAlternativeFerry } from "../itinerary";

interface ItineraryPlannerProps {
  attractions: Attraction[];
  ferryRoutes: FerryRoute[];
  accommodations: Accommodation[];
  isDarkMode: boolean;
  onSwapFerry?: (
    affectedDayNumber: number,
    itineraryItemId: string,
    newFerry: FerryRoute,
  ) => void;
}

export const ItineraryPlanner: React.FC<ItineraryPlannerProps> = ({
  attractions,
  ferryRoutes,
  isDarkMode,
  onSwapFerry,
}) => {
  const [days, setDays] = useSavedState("itinerary");
  const itineraryId = useId();
  // Trip Duration State (1 to 4 days)
  const [tripDays, setTripDays] = useState<number>(days.length || 3);
  const [selectedArrivalFerryId, setSelectedArrivalFerryId] =
    useState<string>("ferry-1");
  const [selectedDepartureFerryId, setSelectedDepartureFerryId] =
    useState<string>("ferry-2");
  const [selectedAttractionIds, setSelectedAttractionIds] = useState<
    Set<string>
  >(() => {
    // Default pick top popular attractions
    const popular = attractions.filter((a) => a.isPopular).map((a) => a.id);
    return new Set(
      popular.length > 0 ? popular : attractions.slice(0, 5).map((a) => a.id),
    );
  });

  // Itinerary state
  const [showConfigDrawer, setShowConfigDrawer] = useState<boolean>(false);
  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);
  useEffect(() => {
    if (!copiedNotification) return;
    const timer = window.setTimeout(() => setCopiedNotification(false), 3000);
    return () => window.clearTimeout(timer);
  }, [copiedNotification]);

  // Drag and Drop tracking state
  const [draggedItem, setDraggedItem] = useState<{
    dayNumber: number;
    itemId: string;
  } | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<{
    dayNumber: number;
    index: number;
  } | null>(null);

  // New item modal / quick form
  const [addingToDay, setAddingToDay] = useState<number | null>(null);
  const [newActivityTitle, setNewActivityTitle] = useState("");
  const [newActivityTime, setNewActivityTime] = useState("14:00");
  const [newActivityLocation, setNewActivityLocation] =
    useState("Poblacion, Sibale");
  const [newActivityNotes, setNewActivityNotes] = useState("");

  // Ferry options
  const arrivalFerries = useMemo(
    () =>
      ferryRoutes.filter(
        (f) =>
          f.destination.toLowerCase().includes("concepcion") ||
          f.destination.toLowerCase().includes("sibale"),
      ),
    [ferryRoutes],
  );
  const departureFerries = useMemo(
    () =>
      ferryRoutes.filter(
        (f) =>
          f.origin.toLowerCase().includes("concepcion") ||
          f.origin.toLowerCase().includes("sibale"),
      ),
    [ferryRoutes],
  );

  const toggleAttractionSelection = (id: string) => {
    setSelectedAttractionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAllAttractions = () => {
    setSelectedAttractionIds(new Set(attractions.map((a) => a.id)));
  };

  const clearSelectedAttractions = () => {
    setSelectedAttractionIds(new Set());
  };

  // Algorithm to auto-generate day-by-day plan
  const handleGenerateItinerary = useCallback(
    (numDays: number = tripDays) => {
      const chosenAttractions = attractions.filter((a) =>
        selectedAttractionIds.has(a.id),
      );
      const arrivalFerry =
        ferryRoutes.find((f) => f.id === selectedArrivalFerryId) ||
        arrivalFerries[0] ||
        ferryRoutes[0];
      const departureFerry =
        ferryRoutes.find((f) => f.id === selectedDepartureFerryId) ||
        departureFerries[0] ||
        ferryRoutes[1];

      try {
        const generatedDays = generateItinerary({
          numDays,
          chosenAttractions,
          arrivalFerry,
          departureFerry,
          itineraryId,
        });
        setDays(generatedDays);
        setShowConfigDrawer(false);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to generate this itinerary. Check the ferry times and try again.");
      }
    },
    [
      tripDays,
      attractions,
      selectedAttractionIds,
      ferryRoutes,
      selectedArrivalFerryId,
      selectedDepartureFerryId,
      arrivalFerries,
      departureFerries,
      setDays,
      itineraryId,
    ],
  );

  useEffect(() => {
    if (!days.length && attractions.length && ferryRoutes.length)
      handleGenerateItinerary(3);
  }, [
    days.length,
    attractions.length,
    ferryRoutes.length,
    handleGenerateItinerary,
  ]);

  // Drag and Drop handlers
  const handleDragStart = (
    e: React.DragEvent,
    dayNumber: number,
    itemId: string,
  ) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", JSON.stringify({ dayNumber, itemId }));
    setDraggedItem({ dayNumber, itemId });
  };

  const handleDragOver = (
    e: React.DragEvent,
    dayNumber: number,
    index: number,
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (
      !dragOverTarget ||
      dragOverTarget.dayNumber !== dayNumber ||
      dragOverTarget.index !== index
    ) {
      setDragOverTarget({ dayNumber, index });
    }
  };

  const handleDragLeave = () => {
    setDragOverTarget(null);
  };

  const handleDrop = (
    e: React.DragEvent,
    targetDayNumber: number,
    targetIndex: number,
  ) => {
    e.preventDefault();
    setDragOverTarget(null);

    if (!draggedItem) return;

    const sourceDayNum = draggedItem.dayNumber;
    const itemId = draggedItem.itemId;

    setDays((prevDays) =>
      moveItineraryItem(prevDays, sourceDayNum, itemId, targetDayNumber, targetIndex),
    );

    setDraggedItem(null);
  };

  // Delete item from itinerary
  const handleDeleteItem = (dayNumber: number, itemId: string) => {
    setDays((prev) =>
      prev.map((day) => {
        if (day.dayNumber === dayNumber) {
          return {
            ...day,
            items: day.items.filter((i) => i.id !== itemId),
          };
        }
        return day;
      }),
    );
  };

  // Add custom activity
  const handleAddCustomActivity = (dayNumber: number) => {
    if (!newActivityTitle.trim()) return;

    const newItem: ItineraryItem = {
      id: crypto.randomUUID(),
      title: newActivityTitle.trim(),
      category: "custom",
      time: newActivityTime || "12:00 PM",
      duration: "1 hour",
      location: newActivityLocation.trim() || "Sibale Island",
      notes: newActivityNotes.trim() || "Custom planned activity.",
      badge: "CUSTOM",
    };

    setDays((prev) =>
      prev.map((day) => {
        if (day.dayNumber === dayNumber) {
          return {
            ...day,
            items: [...day.items, newItem],
          };
        }
        return day;
      }),
    );

    // Reset form
    setNewActivityTitle("");
    setNewActivityNotes("");
    setAddingToDay(null);
  };

  // Print view
  const handlePrint = () => {
    window.print();
  };

  // Copy text summary to clipboard
  const handleCopySummary = async () => {
    let summary = `SIBALE ISLAND TRIP ITINERARY (${days.length} Days)\n\n`;
    days.forEach((day) => {
      summary += `📅 ${day.title.toUpperCase()}\n`;
      day.items.forEach((item, idx) => {
        summary += `  ${idx + 1}. [${item.time}] ${item.title} (${item.location})${item.cost ? ` • ${item.cost}` : ""}\n`;
        if (item.notes) summary += `     Note: ${item.notes}\n`;
      });
      summary += "\n";
    });
    summary += "Confirm routes, transport schedules, and reservations before traveling.\n";
    summary += `Prepared with Tara Sibale! App\n`;

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedNotification(true);
      toast.success("Itinerary copied to clipboard.");
    } catch {
      toast.error("Unable to copy. Check clipboard permissions and try again.");
    }
  };

  // Calculate quick stats
  const totalStops = days.reduce((acc, d) => acc + d.items.length, 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-8 animate-fadeIn">
      {/* Printable Dossier Header (Visible only during window.print) */}
      <div className="hidden print:block p-6 border-b-2 border-slate-900 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-black text-slate-950 uppercase tracking-wider">
              Tara Sibale!
            </h1>
            <p className="text-sm font-semibold text-slate-600">
              Sibale Island Trip Itinerary
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Municipality of Concepcion (Maestro de Campo), Romblon,
              Philippines
            </p>
          </div>
          <div className="text-right">
            <span className="inline-block px-3 py-1 bg-slate-900 text-white text-xs font-bold rounded">
              {days.length}-DAY EXPEDITION
            </span>
            <p className="text-xs text-slate-500 mt-2">
              Confirm routes, schedules, and reservations before traveling.
            </p>
          </div>
        </div>
      </div>

      {/* Screen Header & Top Action Toolbar */}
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
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border transition-all ${
              showConfigDrawer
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
            className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-colors ${
              copiedNotification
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

      {/* Generator & Selection Drawer */}
      <SurfacePresence>{showConfigDrawer && (
        <ItineraryConfiguration
              isDarkMode={isDarkMode}
              setShowConfigDrawer={setShowConfigDrawer}
              setTripDays={setTripDays}
              tripDays={tripDays}
              selectedArrivalFerryId={selectedArrivalFerryId}
              setSelectedArrivalFerryId={setSelectedArrivalFerryId}
              arrivalFerries={arrivalFerries}
              selectedDepartureFerryId={selectedDepartureFerryId}
              setSelectedDepartureFerryId={setSelectedDepartureFerryId}
              departureFerries={departureFerries}
              selectedAttractionIds={selectedAttractionIds}
              attractions={attractions}
              selectAllAttractions={selectAllAttractions}
              clearSelectedAttractions={clearSelectedAttractions}
              toggleAttractionSelection={toggleAttractionSelection}
              handleGenerateItinerary={handleGenerateItinerary}
            />
      )}</SurfacePresence>

      {/* Reorder instructions badge for users */}
      <div className="print:hidden flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-700 dark:text-teal-300 text-xs">
        <GripVertical className="w-4 h-4 shrink-0 text-teal-500" />
        <span>
          <strong>Pro-tip:</strong> Grab the dotted handle{" "}
          <span className="font-mono bg-teal-500/20 px-1 py-0.5 rounded">
            ⋮⋮
          </span>{" "}
          on any card to drag and reorder stops within a day or move activities
          between different days!
        </span>
      </div>

      {/* Day by Day Plan Container */}
      <div className="space-y-8">
        {days.map((day) => (<ItineraryDayCard key={day.dayNumber}
              day={day}
              isDarkMode={isDarkMode}
              setAddingToDay={setAddingToDay}
              addingToDay={addingToDay}
              setNewActivityTitle={setNewActivityTitle}
              newActivityTitle={newActivityTitle}
              newActivityTime={newActivityTime}
              setNewActivityTime={setNewActivityTime}
              newActivityLocation={newActivityLocation}
              setNewActivityLocation={setNewActivityLocation}
              newActivityNotes={newActivityNotes}
              setNewActivityNotes={setNewActivityNotes}
              handleAddCustomActivity={handleAddCustomActivity}
              handleDragOver={handleDragOver}
              handleDrop={handleDrop}
              handleDragStart={handleDragStart}
              handleDragLeave={handleDragLeave}
              ferryRoutes={ferryRoutes}
              onSwapFerry={onSwapFerry}
              handleDeleteItem={handleDeleteItem}
              dragOverTarget={dragOverTarget}
              dayNumber={dayNumber}
              index={index}
            />))}
      </div>

      {/* Useful Island Contact & Packing Tips Footer for Print & Screen */}
      <div
        className={`p-6 rounded-2xl border ${
          isDarkMode
            ? "bg-slate-900/50 border-white/10"
            : "bg-slate-50 border-slate-200"
        }`}>
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white mb-3">
          Sibale Island Travel Logistics & Contacts
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-1">
              🚢 Port Manifest & Boarding
            </h4>
            <p>
              Passenger registration opens 45 mins before boat departure at
              Pinamalayan or Concepcion port terminals. Environmental fee of ₱50
              is payable upon island arrival.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-1">
              💵 Cash & Connectivity
            </h4>
            <p>
              Sibale has no bank ATMs. Bring adequate Philippine Peso cash for
              habal-habal rides, seafood, and homestays. Smart LTE is strongest
              in Poblacion and Bachawan.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-1">
              📞 Municipal Assistance
            </h4>
            <p>
              Get current emergency and tourism contact numbers from local authorities before traveling.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
