import React from "react";
import { AnimatedSurface } from "../SurfacePresence";
import { ChevronDown, ChevronUp, TrendingUp, Mountain, Clock, MapPin, Activity, Download } from "lucide-react";
import { TrailElevationChart } from "../TrailElevationChart";
import { TrailPlayback } from "./TrailPlayback";
import { TrailWaypoints } from "./TrailWaypoints";
import { PORTFOLIO_MODE } from "../../portfolio";
import type { MobileTrailDossierProps } from "./TrailDossierProps";

export function MobileTrailDossier({
  isMobileSheetExpanded,
  setIsMobileSheetExpanded,
  selectedTrail,
  simulationProgress,
  simulatedDistance,
  simulatedAltitude,
  isSimulatingTrek,
  setIsSimulatingTrek,
  setSimulationProgress,
  isDarkMode,
  selectedWaypoint,
  handleSelectWaypoint,
  handleExportTrailGPX,
}: MobileTrailDossierProps): React.JSX.Element {
  return (
    <AnimatedSurface
      className={`lg:hidden absolute bottom-0 left-0 right-0 z-30 transition-all duration-300 ease-in-out ${isMobileSheetExpanded
          ? "h-[76dvh] max-h-[620px] shadow-[0_-16px_40px_rgba(0,0,0,0.8)]"
          : "h-[72px] shadow-[0_-4px_20px_rgba(0,0,0,0.5)]"
        } rounded-t-3xl border-t border-white/20 bg-slate-950/95 backdrop-blur-2xl text-white flex flex-col pointer-events-auto`}>
      {/* Drag Handle & Peek Header Bar */}
      <button
        type="button"
        onClick={() => setIsMobileSheetExpanded(!isMobileSheetExpanded)}
        className="w-full p-3 pb-2 cursor-pointer flex flex-col items-center select-none text-left bg-transparent border-none"
        aria-label={
          isMobileSheetExpanded
            ? "Collapse trail sheet"
            : "Expand trail sheet"
        }>
        <div className="w-12 h-1.5 bg-slate-400/50 rounded-full mb-2" />
        <div className="w-full flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 min-w-0">
            <span
              data-difficulty={selectedTrail.difficulty}
              className="trail-difficulty-badge px-2 py-0.5 rounded-full uppercase shrink-0">
              {selectedTrail.difficulty}
            </span>
            <span className="text-xs font-bold text-white truncate">
              {selectedTrail.name}
            </span>
            <span className="text-[10px] text-teal-300 font-mono shrink-0">
              {selectedTrail.distanceKm} km
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0 text-teal-400 text-[10px] font-bold">
            <span>
              {isMobileSheetExpanded
                ? "Minimize"
                : "Elevation & Waypoints"}
            </span>
            {isMobileSheetExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </div>
        </div>
      </button>

      {/* Scrollable Expanded Trail Dossier Content */}
      {isMobileSheetExpanded && (
        <div className="flex-1 overflow-y-auto p-4 pt-1 space-y-4 custom-scrollbar pb-6">
          {/* Photo & Badges */}
          <div className="relative h-40 rounded-2xl overflow-hidden shadow-inner">
            <img
              src={selectedTrail.image}
              alt={selectedTrail.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-black/20 to-transparent" />
            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-white text-[11px] font-bold">
              <span className="flex items-center gap-1 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10">
                <TrendingUp className="w-3 h-3 text-teal-400" />
                {selectedTrail.distanceKm} km
              </span>
              <span className="flex items-center gap-1 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10">
                <Mountain className="w-3 h-3 text-amber-400" />
                Peak {selectedTrail.peakElevationMeters}m
              </span>
              <span className="flex items-center gap-1 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10">
                <Clock className="w-3 h-3 text-cyan-400" />
                {selectedTrail.estimatedDuration}
              </span>
            </div>
          </div>

          {/* Title & Barangay Location */}
          <div>
            <h3 className="text-base font-black leading-snug text-white">
              {selectedTrail.name}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-teal-400 font-semibold mt-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{selectedTrail.barangay}</span>
            </div>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              {selectedTrail.description}
            </p>
          </div>

          {/* Elevation Profile Visualization */}
          <div className="p-3.5 rounded-2xl border bg-slate-900/80 border-white/10">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Activity className="w-3.5 h-3.5 text-teal-400" />
                Elevation Profile
              </span>
              <span className="text-[11px] text-teal-400">
                Peak: {selectedTrail.peakElevationMeters}m MASL
              </span>
            </div>

            <div className="h-14 w-full">
              <TrailElevationChart trail={selectedTrail} />
            </div>
          </div>

          {/* Simulation Player */}
          <TrailPlayback distanceKm={selectedTrail.distanceKm} progress={simulationProgress}
            simulatedDistance={simulatedDistance} simulatedAltitude={simulatedAltitude} isSimulating={isSimulatingTrek}
            onToggle={() => setIsSimulatingTrek(!isSimulatingTrek)}
            onReset={() => { setIsSimulatingTrek(false); setSimulationProgress(0); }} isDarkMode={isDarkMode} mobile />

          {/* Waypoints List */}
          <TrailWaypoints waypoints={selectedTrail.waypoints} selectedId={selectedWaypoint?.id}
            onSelect={handleSelectWaypoint} isDarkMode={isDarkMode} mobile />

          {/* Actions */}
          <div className="pt-1 pb-4">
            <button
              disabled={PORTFOLIO_MODE}
              title="Route data is unverified. Confirm conditions locally."
              onClick={() => handleExportTrailGPX(selectedTrail)}
              className="min-h-[44px] py-2 px-3 rounded-xl bg-slate-900 text-teal-300 border border-teal-500/40 hover:bg-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all">
              <Download className="w-3.5 h-3.5" />
              <span>{PORTFOLIO_MODE ? "GPX Unavailable" : "Download GPX"}</span>
            </button>
          </div>
        </div>
      )}
    </AnimatedSurface>
  );
}
