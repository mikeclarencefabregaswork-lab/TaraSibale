import React from "react";
import { Footprints, Pause, Play, RotateCcw } from "lucide-react";

export interface TrailPlaybackProps {
  distanceKm: number;
  progress: number;
  simulatedDistance: string;
  simulatedAltitude: number;
  isSimulating: boolean;
  onToggle: () => void;
  onReset: () => void;
  isDarkMode: boolean;
  mobile?: boolean;
}

export function TrailPlayback({ distanceKm, progress, simulatedDistance, simulatedAltitude, isSimulating, onToggle, onReset, isDarkMode, mobile = false }: TrailPlaybackProps): React.JSX.Element {
  const styles = playbackStyles(mobile, isDarkMode);
  return (
    <div className={styles.container}>
      <div className="flex items-center justify-between text-xs">
        <span className={`font-bold flex items-center gap-1.5 ${styles.title}`}>
          <Footprints className={`w-4 h-4 ${styles.icon}`} />
          Trail Animation
        </span>
        <span className={`text-[11px] font-mono ${styles.metrics}`}>{simulatedDistance} / {distanceKm} km ({progress}%)</span>
      </div>
      <div className={`w-full h-2 rounded-full overflow-hidden ${styles.track}`}>
        <div className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>
      <div className={`flex items-center justify-between text-[11px] pt-1 ${styles.text}`}>
        <span>{mobile ? "Altitude:" : "Current Alt:"}{" "}<strong className={styles.altitude}>{simulatedAltitude}m</strong></span>
        <div className="flex items-center gap-1.5">
          <button onClick={onToggle} className={`${mobile ? "min-h-[40px] " : ""}px-3 py-1 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-sm cursor-pointer transition-all`}>
            {isSimulating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isSimulating ? "Pause" : styles.playLabel}</span>
          </button>
          <button onClick={onReset} className={styles.reset} title="Reset Trek"><RotateCcw className="w-3.5 h-3.5" /></button>
        </div>
      </div>
    </div>
  );
}

function playbackStyles(mobile: boolean, isDarkMode: boolean) {
  if (mobile) return {
    container: "p-3.5 rounded-2xl border bg-slate-900/80 border-teal-500/30 space-y-2",
    title: "text-teal-200", icon: "text-teal-400", metrics: "text-teal-300", track: "bg-slate-800",
    text: "text-slate-300", altitude: "text-teal-300", playLabel: "Simulate",
    reset: "min-h-[40px] min-w-[40px] flex items-center justify-center p-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer",
  };
  return {
    container: `p-4 rounded-2xl border space-y-2.5 ${isDarkMode ? "bg-slate-950/70 border-teal-500/30" : "bg-teal-50/70 border-teal-200"}`,
    title: "text-teal-900 dark:text-teal-200", icon: "text-teal-500", metrics: "text-teal-700 dark:text-teal-300",
    track: "bg-slate-200 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-300", altitude: "text-teal-600 dark:text-teal-300", playLabel: "Simulate Walk",
    reset: "p-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 cursor-pointer",
  };
}
