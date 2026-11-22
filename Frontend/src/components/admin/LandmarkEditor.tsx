import React from "react";
import { AdminEditorDialog } from "./AdminEditorDialog";
import { AdminImageField } from "./AdminImageField";
import { CURATED_ATTRACTION_IMAGES, SIBALE_COORDINATE_PRESETS } from "../../data/adminDefaults";
import { isSubmitKey } from "../../keyboard";

interface LandmarkEditorProps {
  editingLandmarkId: string | null;
  isDarkMode: boolean;
  saving: boolean;
  adminError: string | null;
  setIsLandmarkModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleSaveLandmark: (e: React.FormEvent) => Promise<void>;
  lmName: string;
  setLmName: React.Dispatch<React.SetStateAction<string>>;
  lmCategory: "beach" | "landmark" | "culture" | "viewpoint" | "sanctuary";
  setLmCategory: React.Dispatch<React.SetStateAction<"beach" | "landmark" | "culture" | "viewpoint" | "sanctuary">>;
  lmLocation: string;
  setLmLocation: React.Dispatch<React.SetStateAction<string>>;
  lmImage: string;
  setLmImage: React.Dispatch<React.SetStateAction<string>>;
  lmDescription: string;
  setLmDescription: React.Dispatch<React.SetStateAction<string>>;
  setLmLat: React.Dispatch<React.SetStateAction<number>>;
  setLmLng: React.Dispatch<React.SetStateAction<number>>;
  lmLat: number;
  lmLng: number;
  lmEntryFee: string;
  setLmEntryFee: React.Dispatch<React.SetStateAction<string>>;
  lmBestTime: string;
  setLmBestTime: React.Dispatch<React.SetStateAction<string>>;
  lmHighlightInput: string;
  setLmHighlightInput: React.Dispatch<React.SetStateAction<string>>;
  handleAddHighlightTag: () => void;
  lmHighlights: string[];
  handleRemoveHighlightTag: (tag: string) => void;
  lmIsPopular: boolean;
  setLmIsPopular: React.Dispatch<React.SetStateAction<boolean>>;
}

export function LandmarkEditor({
  editingLandmarkId,
  isDarkMode,
  saving,
  adminError,
  setIsLandmarkModalOpen,
  handleSaveLandmark,
  lmName,
  setLmName,
  lmCategory,
  setLmCategory,
  lmLocation,
  setLmLocation,
  lmImage,
  setLmImage,
  lmDescription,
  setLmDescription,
  setLmLat,
  setLmLng,
  lmLat,
  lmLng,
  lmEntryFee,
  setLmEntryFee,
  lmBestTime,
  setLmBestTime,
  lmHighlightInput,
  setLmHighlightInput,
  handleAddHighlightTag,
  lmHighlights,
  handleRemoveHighlightTag,
  lmIsPopular,
  setLmIsPopular,
}: LandmarkEditorProps): React.JSX.Element {
  const inputColors = isDarkMode
    ? "bg-white/5 border-slate-700 text-white"
    : "bg-slate-50 border-slate-300 text-slate-900";
  return (
    <AdminEditorDialog title={editingLandmarkId ? "Edit Island Landmark" : "Add New Sibale Landmark"} description="Specify coordinates, audio narration, and visiting highlights" submitLabel={editingLandmarkId ? "Save Landmark Changes" : "Register Landmark to Website"} accent="teal" isDarkMode={isDarkMode} saving={saving} error={adminError} onClose={() => setIsLandmarkModalOpen(false)} onSubmit={handleSaveLandmark}>
      <div>
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
          Landmark Name *
        </label>
        <input
          type="text"
          value={lmName}
          onChange={(e) => setLmName(e.target.value)}
          placeholder="e.g. Dampali Sea Arch & Marine Cave"
          required
          className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border ${inputColors
            }`}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Category *
          </label>
          <select
            value={lmCategory}
            onChange={(e) => setLmCategory(e.target.value as any)}
            className={`w-full px-3 py-2.5 rounded-2xl text-xs sm:text-sm border ${isDarkMode
              ? "bg-[#103c50] border-slate-700 text-white"
              : "bg-slate-50 border-slate-300 text-slate-900"
              }`}>
            <option value="beach">🏖️ Beach & Cove</option>
            <option value="landmark">
              🏛️ Heritage Landmark / Ruins
            </option>
            <option value="viewpoint">
              ⛰️ Viewpoint / Summit Trail
            </option>
            <option value="culture">
              🏺 Cultural Heritage & Tradition
            </option>
            <option value="sanctuary">
              🐠 Marine Sanctuary & Reef
            </option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Barangay Location *
          </label>
          <input
            type="text"
            value={lmLocation}
            onChange={(e) => setLmLocation(e.target.value)}
            placeholder="e.g. Brgy. Bachawan, Concepcion"
            required
            className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border ${inputColors
              }`}
          />
        </div>
      </div>
      <AdminImageField label="Photo Image URL" presetLabel="Quick Presets:" value={lmImage} onChange={setLmImage} presets={CURATED_ATTRACTION_IMAGES} accent="teal" isDarkMode={isDarkMode} />
      <div>
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
          Description *
        </label>
        <textarea
          value={lmDescription}
          onChange={(e) => setLmDescription(e.target.value)}
          rows={3}
          placeholder="Describe the natural beauty, history, and what travelers can expect..."
          required
          className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border ${inputColors
            }`}
        />
      </div>
      <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-slate-700/60 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            GPS Coordinates (Map Pin)
          </label>
          <span className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold">
            Preset Barangay coordinates
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 pb-1">
          {SIBALE_COORDINATE_PRESETS.map((cp, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setLmLat(cp.lat);
                setLmLng(cp.lng);
              }}
              className="px-2 py-1 rounded-lg text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-teal-500 hover:text-white font-medium cursor-pointer transition-colors">
              {cp.name.split(" ")[1] || cp.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-[10px] text-slate-500 block">
              Latitude
            </span>
            <input
              type="number"
              step="0.0001"
              value={lmLat}
              onChange={(e) => setLmLat(parseFloat(e.target.value))}
              className={`w-full px-3 py-1.5 rounded-xl text-xs border ${isDarkMode
                ? "bg-white/5 border-slate-700 text-white"
                : "bg-white border-slate-300 text-slate-900"
                }`}
            />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">
              Longitude
            </span>
            <input
              type="number"
              step="0.0001"
              value={lmLng}
              onChange={(e) => setLmLng(parseFloat(e.target.value))}
              className={`w-full px-3 py-1.5 rounded-xl text-xs border ${isDarkMode
                ? "bg-white/5 border-slate-700 text-white"
                : "bg-white border-slate-300 text-slate-900"
                }`}
            />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Entry Fee / Eco-Fee
          </label>
          <input
            type="text"
            value={lmEntryFee}
            onChange={(e) => setLmEntryFee(e.target.value)}
            placeholder="e.g. ₱20 Environmental Fee or Free"
            className={`w-full px-4 py-2.5 rounded-2xl text-xs border ${inputColors
              }`}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Best Visiting Hours
          </label>
          <input
            type="text"
            value={lmBestTime}
            onChange={(e) => setLmBestTime(e.target.value)}
            placeholder="e.g. 6:00 AM - 5:30 PM (Sunset)"
            className={`w-full px-4 py-2.5 rounded-2xl text-xs border ${inputColors
              }`}
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
          Highlights & Features
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={lmHighlightInput}
            onChange={(e) => setLmHighlightInput(e.target.value)}
            onKeyDown={(e) => {
              if (isSubmitKey(e.nativeEvent)) {
                e.preventDefault();
                handleAddHighlightTag();
              }
            }}
            placeholder="Type a feature and press Enter (e.g. Snorkeling, Sea Turtles)"
            className={`flex-1 px-3 py-2 rounded-xl text-xs border ${inputColors
              }`}
          />
          <button
            type="button"
            onClick={handleAddHighlightTag}
            className="px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 cursor-pointer">
            Add Tag
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {lmHighlights.map((tag, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-teal-500/20 text-teal-800 dark:text-teal-200 flex items-center gap-1 border border-teal-500/30">
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveHighlightTag(tag)}
                className="hover:text-rose-500 cursor-pointer ml-1">
                ×
              </button>
            </span>
          ))}
        </div>
      </div>
      <div className="pt-2">
        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={lmIsPopular}
            onChange={(e) => setLmIsPopular(e.target.checked)}
            className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 cursor-pointer"
          />
          <span>Mark as Featured / Top Popular Landmark</span>
        </label>
      </div>
    </AdminEditorDialog>
  );
}
