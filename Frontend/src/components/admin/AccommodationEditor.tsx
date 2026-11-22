import React from "react";
import { AdminEditorDialog } from "./AdminEditorDialog";
import { AdminImageField } from "./AdminImageField";
import { CURATED_ACCOMMODATION_IMAGES } from "../../data/adminDefaults";

interface AccommodationEditorProps {
  editingAccId: string | null;
  isDarkMode: boolean;
  saving: boolean;
  adminError: string | null;
  setIsAccModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleSaveAccommodation: (e: React.FormEvent) => Promise<void>;
  accName: string;
  setAccName: React.Dispatch<React.SetStateAction<string>>;
  accType: "homestay" | "resort" | "cottage" | "inn";
  setAccType: React.Dispatch<React.SetStateAction<"homestay" | "resort" | "cottage" | "inn">>;
  accPrice: number;
  setAccPrice: React.Dispatch<React.SetStateAction<number>>;
  accMaxGuests: number;
  setAccMaxGuests: React.Dispatch<React.SetStateAction<number>>;
  accLocation: string;
  setAccLocation: React.Dispatch<React.SetStateAction<string>>;
  accPhone: string;
  setAccPhone: React.Dispatch<React.SetStateAction<string>>;
  accImage: string;
  setAccImage: React.Dispatch<React.SetStateAction<string>>;
  accDescription: string;
  setAccDescription: React.Dispatch<React.SetStateAction<string>>;
  accAmenities: string[];
  toggleAmenity: (amenity: string) => void;
  accIsFeatured: boolean;
  setAccIsFeatured: React.Dispatch<React.SetStateAction<boolean>>;
}

export function AccommodationEditor({
  editingAccId,
  isDarkMode,
  saving,
  adminError,
  setIsAccModalOpen,
  handleSaveAccommodation,
  accName,
  setAccName,
  accType,
  setAccType,
  accPrice,
  setAccPrice,
  accMaxGuests,
  setAccMaxGuests,
  accLocation,
  setAccLocation,
  accPhone,
  setAccPhone,
  accImage,
  setAccImage,
  accDescription,
  setAccDescription,
  accAmenities,
  toggleAmenity,
  accIsFeatured,
  setAccIsFeatured,
}: AccommodationEditorProps): React.JSX.Element {
  const inputColors = isDarkMode
    ? "bg-white/5 border-slate-700 text-white"
    : "bg-slate-50 border-slate-300 text-slate-900";
  return (
    <AdminEditorDialog title={editingAccId ? "Edit Accommodation" : "Register New Accommodation"} description="List homestays, native cottages, and certified lodging hosts" submitLabel={editingAccId ? "Save Accommodation Changes" : "Register Lodging to Website"} accent="indigo" isDarkMode={isDarkMode} saving={saving} error={adminError} onClose={() => setIsAccModalOpen(false)} onSubmit={handleSaveAccommodation}>
      <div>
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
          Accommodation / Homestay Name *
        </label>
        <input
          type="text"
          value={accName}
          onChange={(e) => setAccName(e.target.value)}
          placeholder="e.g. Dampali Ocean View Native Homestay"
          required
          className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border ${inputColors
            }`}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Lodging Type *
          </label>
          <select
            value={accType}
            onChange={(e) => setAccType(e.target.value as any)}
            className={`w-full px-3 py-2.5 rounded-2xl text-xs sm:text-sm border ${isDarkMode
              ? "bg-[#103c50] border-slate-700 text-white"
              : "bg-slate-50 border-slate-300 text-slate-900"
              }`}>
            <option value="homestay">🏡 Native Homestay</option>
            <option value="resort">🌴 Beach Resort</option>
            <option value="cottage">🛖 Bamboo Cottage</option>
            <option value="inn">🏨 Island Inn</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Price per Night (₱) *
          </label>
          <input
            type="number"
            value={accPrice}
            onChange={(e) => setAccPrice(parseInt(e.target.value) || 0)}
            min={300}
            step={50}
            required
            className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border ${inputColors
              }`}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Max Guest Capacity
          </label>
          <input
            type="number"
            value={accMaxGuests}
            onChange={(e) =>
              setAccMaxGuests(parseInt(e.target.value) || 1)
            }
            min={1}
            max={50}
            className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border ${inputColors
              }`}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Barangay Address *
          </label>
          <input
            type="text"
            value={accLocation}
            onChange={(e) => setAccLocation(e.target.value)}
            placeholder="e.g. Brgy. Bachawan, Concepcion"
            required
            className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border ${inputColors
              }`}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Host Contact Phone *
          </label>
          <input
            type="text"
            value={accPhone}
            onChange={(e) => setAccPhone(e.target.value)}
            placeholder="+63 917 123 4567"
            required
            className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border ${inputColors
              }`}
          />
        </div>
      </div>
      <AdminImageField label="Homestay Photo URL" presetLabel="Quick Photo Presets:" value={accImage} onChange={setAccImage} presets={CURATED_ACCOMMODATION_IMAGES} accent="indigo" isDarkMode={isDarkMode} />
      <div>
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
          Description & Island Host Welcome *
        </label>
        <textarea
          value={accDescription}
          onChange={(e) => setAccDescription(e.target.value)}
          rows={3}
          placeholder="Describe rooms, sea views, solar power, homemade meals, etc."
          required
          className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border ${inputColors
            }`}
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
          Included Amenities
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          {[
            "WiFi",
            "Solar Backup",
            "Native Breakfast",
            "Beachfront View",
            "Air Conditioning",
            "Island Tour Service",
            "Fresh Seafood Meals",
            "Snorkel Gear",
            "Motorbike Rental",
          ].map((amenity) => (
            <label
              key={amenity}
              className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${accAmenities.includes(amenity)
                ? "bg-indigo-500/20 border-indigo-500 text-indigo-950 dark:text-indigo-200 font-bold"
                : "bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                }`}>
              <input
                type="checkbox"
                checked={accAmenities.includes(amenity)}
                onChange={() => toggleAmenity(amenity)}
                className="rounded text-indigo-600 cursor-pointer"
              />
              <span className="text-[11px] truncate">{amenity}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="pt-2">
        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={accIsFeatured}
            onChange={(e) => setAccIsFeatured(e.target.checked)}
            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
          />
          <span>Mark as Certified Top Featured Homestay</span>
        </label>
      </div>
    </AdminEditorDialog>
  );
}
