import React from "react";
import { Home, Palmtree } from "lucide-react";
import { ModalDialog } from "../ModalDialog";
import { CloseButton } from "../CloseButton";

interface AdminEditorDialogProps {
  title: string;
  description: string;
  submitLabel: string;
  accent: "teal" | "indigo";
  isDarkMode: boolean;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
  children: React.ReactNode;
}

export function AdminEditorDialog({ title, description, submitLabel, accent, isDarkMode, saving, error, onClose, onSubmit, children }: AdminEditorDialogProps): React.JSX.Element {
  const Icon = accent === "teal" ? Palmtree : Home;
  const iconColors = accent === "teal"
    ? "bg-teal-500/20 text-teal-600 dark:text-teal-400"
    : "bg-indigo-500/20 text-indigo-600 dark:text-indigo-400";
  const submitColors = accent === "teal"
    ? "from-emerald-600 to-teal-600 hover:shadow-teal-500/25"
    : "from-indigo-600 via-teal-600 to-cyan-600";
  return (
    <ModalDialog label={title} onClose={onClose}>
      <div className={`w-full max-w-2xl rounded-3xl border shadow-2xl p-6 sm:p-8 transition-all ${isDarkMode
        ? "bg-[#0b2d40] border-slate-700 text-slate-100"
        : "bg-white border-slate-300 text-slate-900"}`}>
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-6">
          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${iconColors}`}><Icon className="w-5 h-5" /></div>
            <div>
              <h3 className="text-lg font-black">{title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
            </div>
          </div>
          <CloseButton label="Close editor" onClick={onClose} autoFocus />
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <p role="alert" className="text-rose-600">{error}</p>}
          {children}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer">Cancel</button>
            <button type="submit" disabled={saving} className={`px-6 py-2.5 rounded-2xl bg-gradient-to-r text-white font-extrabold text-xs shadow-lg cursor-pointer ${submitColors}`}>{submitLabel}</button>
          </div>
        </form>
      </div>
    </ModalDialog>
  );
}
