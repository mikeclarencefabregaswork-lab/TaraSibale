import React, { useId } from "react";

interface AdminImageFieldProps {
  label: string;
  presetLabel: string;
  value: string;
  onChange: (value: string) => void;
  presets: readonly { label: string; url: string; }[];
  accent: "teal" | "indigo";
  isDarkMode: boolean;
}

export function AdminImageField({ label, presetLabel, value, onChange, presets, accent, isDarkMode }: AdminImageFieldProps): React.JSX.Element {
  const id = useId();
  const presetColors = accent === "teal"
    ? "bg-teal-500/10 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20 border-teal-500/20"
    : "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 border-indigo-500/20";
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{label}</label>
      <input id={id} type="url" value={value} onChange={e => onChange(e.target.value)}
        placeholder="https://images.unsplash.com/..." required
        className={`w-full px-4 py-2.5 rounded-2xl text-xs border ${isDarkMode
          ? "bg-white/5 border-slate-700 text-white"
          : "bg-slate-50 border-slate-300 text-slate-900"}`} />
      <div className="flex flex-wrap items-center gap-1.5 mt-2">
        <span className="text-[10px] text-slate-500 font-semibold">{presetLabel}</span>
        {presets.map((preset, idx) => (
          <button key={idx} type="button" onClick={() => onChange(preset.url)}
            className={`px-2 py-1 rounded-lg text-[10px] border cursor-pointer ${presetColors}`}>
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}
