import React, { useId } from "react";
import { Navigation } from "lucide-react";

interface DistanceEstimate {
  distKm: string;
  boatMins: number;
  habalMins: number;
  hikeHours: string;
}

interface MapDistanceCalculatorProps {
  pins: readonly { id: string; name: string }[];
  startId: string | null;
  endId: string | null;
  onStartChange: (id: string) => void;
  onEndChange: (id: string) => void;
  estimate: DistanceEstimate | null;
  isDarkMode: boolean;
  mobile?: boolean;
}

export function MapDistanceCalculator({ pins, startId, endId, onStartChange, onEndChange, estimate, isDarkMode, mobile = false }: MapDistanceCalculatorProps): React.JSX.Element {
  const formId = useId();
  const colors = isDarkMode
    ? "bg-slate-900 border-white/15 text-white"
    : "bg-slate-50 border-slate-300 text-slate-900";
  const endpoints = [
    { key: "from", label: "From Location", placeholder: "Select origin...", value: startId, onChange: onStartChange },
    { key: "to", label: "To Destination", placeholder: "Select destination...", value: endId, onChange: onEndChange },
  ];
  return (
    <div className={`p-5 rounded-3xl border space-y-3 backdrop-blur-xl ${isDarkMode
      ? "bg-[#061e2c]/90 border-white/20 text-slate-100"
      : "bg-white/90 border-slate-200 text-slate-900 shadow-sm"}`}>
      <div className="flex items-center gap-2">
        <Navigation className="w-4 h-4 text-teal-600 dark:text-teal-400" />
        <h4 className="font-bold text-sm text-slate-900 dark:text-white">Island Distance & Route Calculator</h4>
      </div>
      <div className={`${mobile ? "grid grid-cols-1 sm:grid-cols-2" : "grid grid-cols-2"} gap-2 text-xs`}>
        {endpoints.map(endpoint => (
          <div key={endpoint.key}>
            <label htmlFor={`${formId}-${endpoint.key}`} className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">{endpoint.label}</label>
            <select id={`${formId}-${endpoint.key}`} value={endpoint.value || ""} onChange={event => endpoint.onChange(event.target.value)}
              className={`w-full ${mobile ? "min-h-[44px] p-2.5" : "p-2"} rounded-xl border text-xs focus:outline-none focus:border-teal-500 ${colors}`}>
              <option value="">{endpoint.placeholder}</option>
              {pins.map(pin => <option key={pin.id} value={pin.id}>{pin.name}</option>)}
            </select>
          </div>
        ))}
      </div>
      {estimate && (
        <div className="p-3.5 rounded-2xl bg-teal-500/15 border border-teal-500/30 text-xs space-y-1.5">
          <p className="font-bold text-teal-950 dark:text-teal-200">Calculated Distance: {estimate.distKm} km</p>
          <div className="grid grid-cols-3 gap-1 text-[11px] text-teal-900 dark:text-teal-300">
            {[
              { label: "🚤 Boat", value: estimate.boatMins, unit: "m" },
              { label: "🏍️ Motor", value: estimate.habalMins, unit: "m" },
              { label: "🥾 Hike", value: estimate.hikeHours, unit: "h" },
            ].map(mode => (
              <div key={mode.label} className={`p-2 rounded-lg bg-teal-500/10${mobile ? " text-center" : ""}`}>
                <span className="block text-[10px] opacity-70">{mode.label}{mobile ? "" : ":"}</span>
                <strong>~{mode.value}{mode.unit}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
