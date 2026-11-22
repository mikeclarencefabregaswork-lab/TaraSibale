import React from "react";
import { TrendingUp, Mountain, Clock, MapPin, Activity, Signal, Droplets, ShieldCheck, AlertTriangle, Download } from "lucide-react";
import { TrailElevationChart } from "../TrailElevationChart";
import { TrailPlayback } from "./TrailPlayback";
import { TrailWaypoints } from "./TrailWaypoints";
import { PORTFOLIO_MODE } from "../../portfolio";
import type { TrailDossierProps } from "./TrailDossierProps";

export function DesktopTrailDossier({
  isDarkMode,
  selectedTrail,
  simulationProgress,
  simulatedDistance,
  simulatedAltitude,
  isSimulatingTrek,
  setIsSimulatingTrek,
  setSimulationProgress,
  selectedWaypoint,
  handleSelectWaypoint,
  handleExportTrailGPX,
}: TrailDossierProps): React.JSX.Element {
  return (
    <div
      className={`p-6 rounded-3xl border space-y-4 backdrop-blur-xl transition-all shadow-lg ${isDarkMode
          ? "bg-[#061e2c]/90 border-white/20 text-slate-100"
          : "bg-white/95 border-slate-200 text-slate-900 shadow-md"
        }`}>
      {/* Card Header & Photo */}
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-inner">
        <img
          src={selectedTrail.image}
          alt={selectedTrail.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-black/20 to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            data-difficulty={selectedTrail.difficulty}
            className="trail-difficulty-badge px-2.5 py-1 rounded-full uppercase shadow-sm">
            {selectedTrail.difficulty} Trek
          </span>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-950/80 text-white backdrop-blur-md border border-white/10">
            {selectedTrail.trailType}
          </span>
        </div>

        {/* Trail Key Metrics on Image */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-bold">
          <span className="flex items-center gap-1 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
            <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
            {selectedTrail.distanceKm} km
          </span>
          <span className="flex items-center gap-1 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
            <Mountain className="w-3.5 h-3.5 text-amber-400" />+
            {selectedTrail.elevationGainMeters}m / Peak{" "}
            {selectedTrail.peakElevationMeters}m
          </span>
          <span className="flex items-center gap-1 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            {selectedTrail.estimatedDuration}
          </span>
        </div>
      </div>

      {/* Title & Barangay Location */}
      <div>
        <h3 className="text-lg font-black leading-snug text-slate-900 dark:text-white">
          {selectedTrail.name}
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-teal-600 dark:text-teal-400 font-semibold mt-1">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>{selectedTrail.barangay}</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
          {selectedTrail.description}
        </p>
      </div>

      {/* Elevation Profile Visualization */}
      <div
        className={`p-4 rounded-2xl border ${isDarkMode
            ? "bg-slate-950/60 border-white/10"
            : "bg-slate-50 border-slate-200"
          }`}>
        <div className="flex items-center justify-between text-xs font-bold mb-2">
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <Activity className="w-3.5 h-3.5 text-teal-500" />
            Elevation Profile
          </span>
          <span className="text-[11px] text-teal-600 dark:text-teal-400">
            Peak: {selectedTrail.peakElevationMeters}m MASL
          </span>
        </div>

        {/* SVG Mini Sparkline Area Graph */}
        <div className="h-16 w-full">
          <TrailElevationChart trail={selectedTrail} />
        </div>
      </div>

      {/* Interactive Virtual Trek Simulation Player */}
      <TrailPlayback distanceKm={selectedTrail.distanceKm} progress={simulationProgress}
        simulatedDistance={simulatedDistance} simulatedAltitude={simulatedAltitude} isSimulating={isSimulatingTrek}
        onToggle={() => setIsSimulatingTrek(!isSimulatingTrek)}
        onReset={() => { setIsSimulatingTrek(false); setSimulationProgress(0); }} isDarkMode={isDarkMode} />

      {/* Waypoints Step-by-Step List */}
      <TrailWaypoints waypoints={selectedTrail.waypoints} selectedId={selectedWaypoint?.id}
        onSelect={handleSelectWaypoint} isDarkMode={isDarkMode} />

      {/* Safety & Logistics Info */}
      <div
        className={`p-4 rounded-2xl border text-xs space-y-2 ${isDarkMode
            ? "bg-slate-950/50 border-white/10"
            : "bg-slate-50 border-slate-200"
          }`}>
        <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
          <Signal className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Cell Signal:</span>{" "}
            {selectedTrail.signalCoverage}
          </div>
        </div>

        <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
          <Droplets className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Water Source:</span>{" "}
            {selectedTrail.waterAvailability}
          </div>
        </div>

        <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Guide Recommendation:</span>{" "}
            {selectedTrail.recommendedGuide
              ? "Local Guide Required/Recommended"
              : "Self-guided allowed"}
          </div>
        </div>

        <div className="flex items-start gap-2 text-amber-700 dark:text-amber-300 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 mt-1">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-tight">
            <strong>Advisory:</strong> {selectedTrail.safetyAdvisory}
          </p>
        </div>
      </div>

      {/* Trail Actions */}
      <div className="pt-2">
        <button
          disabled={PORTFOLIO_MODE}
          title="Route data is unverified. Confirm conditions locally."
          onClick={() => handleExportTrailGPX(selectedTrail)}
          className="py-2.5 px-3 rounded-xl bg-slate-900 text-teal-300 border border-teal-500/40 hover:bg-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all">
          <Download className="w-3.5 h-3.5" />
          <span>{PORTFOLIO_MODE ? "GPX Unavailable" : "Download GPX"}</span>
        </button>
      </div>
    </div>
  );
}
