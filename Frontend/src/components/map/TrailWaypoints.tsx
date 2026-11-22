import React from "react";
import type { TrailWaypoint } from "../../types";

interface TrailWaypointsProps {
  waypoints: TrailWaypoint[];
  selectedId: string | undefined;
  onSelect: (waypoint: TrailWaypoint) => void;
  isDarkMode: boolean;
  mobile?: boolean;
}

export function TrailWaypoints({ waypoints, selectedId, onSelect, isDarkMode, mobile = false }: TrailWaypointsProps): React.JSX.Element {
  const styles = waypointStyles(mobile, isDarkMode);
  return (
    <div className={styles.spacing}>
      <span className={`text-xs font-extrabold uppercase tracking-wider block ${styles.heading}`}>
        {mobile ? "Trail Checkpoints" : "Trail Waypoints & Checkpoints"} ({waypoints.length}):
      </span>
      <div className={`${styles.spacing} ${styles.height} overflow-y-auto pr-1 custom-scrollbar`}>
        {waypoints.map((waypoint, idx) => (
          <div key={waypoint.id} onClick={() => onSelect(waypoint)}
            className={`${styles.padding} rounded-xl border text-xs transition-all cursor-pointer ${selectedId === waypoint.id ? styles.selected : styles.rest}`}>
            <div className="flex items-center justify-between font-bold">
              <span className="flex items-center gap-1.5">
                <span className={`w-4 h-4 rounded-full bg-teal-500/20 text-[10px] flex items-center justify-center font-black ${styles.number}`}>{idx + 1}</span>
                {waypoint.name}
              </span>
              <span className={`text-[10px] font-mono ${styles.elevation}`}>{waypoint.elevationMeters}m</span>
            </div>
            {!mobile && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug pl-5.5">{waypoint.description}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function waypointStyles(mobile: boolean, isDarkMode: boolean) {
  if (mobile) return {
    spacing: "space-y-1.5", heading: "text-slate-400", height: "max-h-40", padding: "p-2",
    selected: "bg-teal-500/20 border-teal-500 text-white ring-1 ring-teal-500",
    rest: "bg-slate-900/60 border-white/5 hover:bg-white/5 text-slate-200", number: "text-teal-300", elevation: "text-teal-400",
  };
  return {
    spacing: "space-y-2", heading: "text-slate-500 dark:text-slate-400", height: "max-h-48", padding: "p-2.5",
    selected: "bg-teal-500/20 border-teal-500/50 text-slate-900 dark:text-white ring-1 ring-teal-500",
    rest: isDarkMode ? "bg-slate-950/40 border-white/5 hover:bg-white/5" : "bg-slate-50 border-slate-200 hover:bg-slate-100",
    number: "text-teal-700 dark:text-teal-300", elevation: "text-teal-600 dark:text-teal-400",
  };
}
