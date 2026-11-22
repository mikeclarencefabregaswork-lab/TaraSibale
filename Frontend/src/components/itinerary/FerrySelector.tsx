import React, { useId } from "react";
import type { FerryRoute } from "../../types";

interface FerrySelectorProps {
  label: string;
  direction: "arrival" | "departure";
  ferries: FerryRoute[];
  selectedId: string;
  onChange: (id: string) => void;
  isDarkMode: boolean;
}

export function FerrySelector({ label, direction, ferries, selectedId, onChange, isDarkMode }: FerrySelectorProps): React.JSX.Element {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">{label}</label>
      <select id={id} value={selectedId} onChange={event => onChange(event.target.value)}
        className={`w-full min-h-[40px] px-3 py-1.5 text-xs rounded-xl border font-medium ${isDarkMode
          ? "bg-slate-800 border-white/10 text-white"
          : "bg-white border-slate-200 text-slate-900"}`}>
        {ferries.map(ferry => (
          <option key={ferry.id} value={ferry.id}>
            {ferry.boatName} ({direction === "arrival" ? `${ferry.origin.split(" ")[0]} ➔ Sibale` : `Sibale ➔ ${ferry.destination.split(" ")[0]}`} @ {ferry.departureTime})
          </option>
        ))}
      </select>
    </div>
  );
}
