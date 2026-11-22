import { LandmarkEditor } from "./admin/LandmarkEditor";
import { AccommodationEditor } from "./admin/AccommodationEditor";
import { AdminOverview } from "./admin/AdminOverview";
import { AdminVerifications } from "./admin/AdminVerifications";
import { AdminPermissions } from "./admin/AdminPermissions";
import { useConfirmation } from "./useConfirmation";
import { SlidingPanel } from "./SlidingPanel";
import { SurfacePresence } from "./SurfacePresence";
import { toast } from "../toastStore";
import {
  Activity,
  Award,
  Edit2,
  Home,
  Key,
  MapPin,
  Palmtree,
  Phone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import React, { useState } from "react";
import { errorText } from "../api";
import {
  CURATED_ACCOMMODATION_IMAGES,
  CURATED_ATTRACTION_IMAGES,
  DEFAULT_SYSTEM_PERMISSIONS,
} from "../data/adminDefaults";
import {
  Accommodation,
  Attraction,
  SystemPermissions,
  UserProfile,
  VerificationApplicant,
} from "../types";

interface AdminPageProps {
  isDarkMode: boolean;
  currentUser: UserProfile | null;
  attractions: Attraction[];
  onUpdateAttractions: (attractions: Attraction[]) => Promise<void>;
  accommodations: Accommodation[];
  onUpdateAccommodations: (accommodations: Accommodation[]) => Promise<void>;
  verificationApplicants: VerificationApplicant[];
  onUpdateVerificationApplicants: (
    applicants: VerificationApplicant[],
  ) => Promise<void>;
  systemPermissions: SystemPermissions;
  onUpdateSystemPermissions: (permissions: SystemPermissions) => Promise<void>;
  onLoginAsAdmin: () => void;
  setActiveTab: (tab: string) => void;
}

export function AdminPage({
  isDarkMode,
  currentUser,
  attractions,
  onUpdateAttractions,
  accommodations,
  onUpdateAccommodations,
  verificationApplicants,
  onUpdateVerificationApplicants,
  systemPermissions,
  onUpdateSystemPermissions,
  onLoginAsAdmin,
}: AdminPageProps) {
  const { confirm, dialog: confirmationDialog } = useConfirmation();
  const [adminSubTab, setAdminSubTab] = useState<
    | "overview"
    | "landmarks"
    | "accommodations"
    | "verifications"
    | "permissions"
  >("overview");

  // Landmark Modal & State
  const [isLandmarkModalOpen, setIsLandmarkModalOpen] = useState(false);
  const [editingLandmarkId, setEditingLandmarkId] = useState<string | null>(
    null,
  );
  const [landmarkSearch, setLandmarkSearch] = useState("");
  const [landmarkCategoryFilter, setLandmarkCategoryFilter] =
    useState<string>("all");

  // Landmark Form fields
  const [lmName, setLmName] = useState("");
  const [lmCategory, setLmCategory] = useState<
    "beach" | "landmark" | "culture" | "viewpoint" | "sanctuary"
  >("landmark");
  const [lmImage, setLmImage] = useState("");
  const [lmDescription, setLmDescription] = useState("");
  const [lmLocation, setLmLocation] = useState("");
  const [lmLat, setLmLat] = useState(12.9231);
  const [lmLng, setLmLng] = useState(121.7089);
  const [lmHighlights, setLmHighlights] = useState<string[]>([]);
  const [lmHighlightInput, setLmHighlightInput] = useState("");
  const [lmEntryFee, setLmEntryFee] = useState("Free Entry");
  const [lmBestTime, setLmBestTime] = useState("8:00 AM - 5:00 PM");
  const [lmAudioGuide, setLmAudioGuide] = useState("");
  const [lmIsPopular, setLmIsPopular] = useState(false);

  // Accommodation Modal & State
  const [isAccModalOpen, setIsAccModalOpen] = useState(false);
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [accSearch, setAccSearch] = useState("");
  const [accTypeFilter, setAccTypeFilter] = useState<string>("all");

  // Accommodation Form fields
  const [accName, setAccName] = useState("");
  const [accType, setAccType] = useState<
    "homestay" | "resort" | "cottage" | "inn"
  >("homestay");
  const [accImage, setAccImage] = useState("");
  const [accPrice, setAccPrice] = useState(1200);
  const [accLocation, setAccLocation] = useState("Brgy. Poblacion, Concepcion");
  const [accPhone, setAccPhone] = useState("+63 917 123 4567");
  const [accMaxGuests, setAccMaxGuests] = useState(4);
  const [accDescription, setAccDescription] = useState("");
  const [accLat, setAccLat] = useState(12.9231);
  const [accLng, setAccLng] = useState(121.7089);
  const [accAmenities, setAccAmenities] = useState<string[]>([
    "WiFi",
    "Solar Backup",
    "Native Breakfast",
  ]);
  const [accRoomTypes, setAccRoomTypes] = useState<string[]>([
    "Standard Fan Room",
    "Aircon Deluxe",
  ]);
  const [accIsFeatured, setAccIsFeatured] = useState(false);

  // Verification filter
  const [verifStatusFilter, setVerifStatusFilter] = useState<
    "ALL" | "PENDING" | "APPROVED" | "REJECTED"
  >("ALL");
  const [verifRoleFilter, setVerifRoleFilter] = useState<
    "ALL" | "host" | "guide"
  >("ALL");
  const [saving, setSaving] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  const showNotification = (msg: string) => toast.success(msg);

  // Check admin rights
  const isAdmin = currentUser?.role === "admin";

  // HANDLERS FOR LANDMARKS
  const openNewLandmarkModal = () => {
    setEditingLandmarkId(null);
    setLmName("");
    setLmCategory("landmark");
    setLmImage(CURATED_ATTRACTION_IMAGES[2].url);
    setLmDescription("");
    setLmLocation("Brgy. Poblacion, Concepcion");
    setLmLat(12.9231);
    setLmLng(121.7089);
    setLmHighlights(["Scenic View", "Heritage Site", "Photo Spot"]);
    setLmEntryFee("Free Entry");
    setLmBestTime("7:00 AM - 5:30 PM");
    setLmAudioGuide("Welcome to this historic spot in Sibale Island...");
    setLmIsPopular(false);
    setIsLandmarkModalOpen(true);
  };

  const openEditLandmarkModal = (landmark: Attraction) => {
    setEditingLandmarkId(landmark.id);
    setLmName(landmark.name);
    setLmCategory(landmark.category);
    setLmImage(landmark.image);
    setLmDescription(landmark.description);
    setLmLocation(landmark.locationName);
    setLmLat(landmark.lat);
    setLmLng(landmark.lng);
    setLmHighlights(landmark.highlights || []);
    setLmEntryFee(landmark.entryFee || "Free Entry");
    setLmBestTime(landmark.bestTime || "8:00 AM - 5:00 PM");
    setLmAudioGuide(landmark.audioGuideText || "");
    setLmIsPopular(landmark.isPopular || false);
    setIsLandmarkModalOpen(true);
  };

  const handleSaveLandmark = async (e: React.FormEvent) => {
    if (saving) return;
    setSaving(true);
    setAdminError(null);
    try {
      e.preventDefault();
      if (!lmName.trim()) return;

      if (editingLandmarkId) {
        // Edit existing
        const updated = attractions.map((item) => {
          if (item.id === editingLandmarkId) {
            return {
              ...item,
              name: lmName.trim(),
              category: lmCategory,
              image: lmImage || CURATED_ATTRACTION_IMAGES[0].url,
              description: lmDescription.trim(),
              locationName: lmLocation.trim(),
              lat: lmLat,
              lng: lmLng,
              highlights: lmHighlights,
              entryFee: lmEntryFee,
              bestTime: lmBestTime,
              audioGuideText: lmAudioGuide,
              isPopular: lmIsPopular,
            };
          }
          return item;
        });
        await onUpdateAttractions(updated);
        showNotification(`Updated landmark: "${lmName}"`);
      } else {
        // Create new
        const newLandmark: Attraction = {
          id: `attraction-${Date.now()}`,
          name: lmName.trim(),
          category: lmCategory,
          image: lmImage || CURATED_ATTRACTION_IMAGES[0].url,
          gallery: [lmImage || CURATED_ATTRACTION_IMAGES[0].url],
          description: lmDescription.trim(),
          rating: 0,
          reviewCount: 0,
          locationName: lmLocation.trim(),
          lat: lmLat,
          lng: lmLng,
          highlights:
            lmHighlights.length > 0
              ? lmHighlights
              : ["Scenic Sibale Island", "Eco-Tourism"],
          entryFee: lmEntryFee,
          bestTime: lmBestTime,
          audioGuideText: lmAudioGuide,
          isPopular: lmIsPopular,
        };
        await onUpdateAttractions([newLandmark, ...attractions]);
        showNotification(`Successfully added new landmark: "${lmName}"`);
      }
      setIsLandmarkModalOpen(false);
    } catch (error) {
      setAdminError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLandmark = async (id: string, name: string) => {
    if (saving) return;
    setSaving(true);
    setAdminError(null);
    try {
      if (
        await confirm(
          `Are you sure you want to remove "${name}" from Sibale landmarks registry?`,
        )
      ) {
        const filtered = attractions.filter((a) => a.id !== id);
        await onUpdateAttractions(filtered);
        showNotification(`Removed landmark: "${name}"`);
      }
    } catch (error) {
      setAdminError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const handleAddHighlightTag = () => {
    if (
      lmHighlightInput.trim() &&
      !lmHighlights.includes(lmHighlightInput.trim())
    ) {
      setLmHighlights([...lmHighlights, lmHighlightInput.trim()]);
      setLmHighlightInput("");
    }
  };

  const handleRemoveHighlightTag = (tag: string) => {
    setLmHighlights(lmHighlights.filter((t) => t !== tag));
  };

  // HANDLERS FOR ACCOMMODATIONS
  const openNewAccModal = () => {
    setEditingAccId(null);
    setAccName("");
    setAccType("homestay");
    setAccImage(CURATED_ACCOMMODATION_IMAGES[0].url);
    setAccPrice(1200);
    setAccLocation("Brgy. Poblacion, Concepcion");
    setAccPhone("+63 917 882 1234");
    setAccMaxGuests(4);
    setAccDescription(
      "Authentic local homestay hosted by native island family with home-cooked seafood breakfast and solar power.",
    );
    setAccLat(12.9231);
    setAccLng(121.7089);
    setAccAmenities([
      "WiFi",
      "Solar Backup",
      "Native Breakfast",
      "Island Tour",
    ]);
    setAccRoomTypes(["Standard Fan Room", "Aircon Family Suite"]);
    setAccIsFeatured(false);
    setIsAccModalOpen(true);
  };

  const openEditAccModal = (acc: Accommodation) => {
    setEditingAccId(acc.id);
    setAccName(acc.name);
    setAccType(acc.type);
    setAccImage(acc.image);
    setAccPrice(acc.pricePerNight ?? 0);
    setAccLocation(acc.location);
    setAccPhone(acc.contactPhone);
    setAccMaxGuests(acc.maxGuests || 4);
    setAccDescription(acc.description);
    setAccLat(acc.coordinates?.lat || 12.9231);
    setAccLng(acc.coordinates?.lng || 121.7089);
    setAccAmenities(acc.amenities || []);
    setAccRoomTypes(acc.roomTypes || ["Standard Room"]);
    setAccIsFeatured(acc.isFeatured || false);
    setIsAccModalOpen(true);
  };

  const handleSaveAccommodation = async (e: React.FormEvent) => {
    if (saving) return;
    setSaving(true);
    setAdminError(null);
    try {
      e.preventDefault();
      if (!accName.trim()) return;

      if (editingAccId) {
        const updated = accommodations.map((item) => {
          if (item.id === editingAccId) {
            return {
              ...item,
              name: accName.trim(),
              type: accType,
              image: accImage || CURATED_ACCOMMODATION_IMAGES[0].url,
              pricePerNight:
                item.bookingMode === "reference-only"
                  ? item.pricePerNight
                  : Number(accPrice),
              location: accLocation.trim(),
              contactPhone: accPhone.trim(),
              maxGuests:
                item.bookingMode === "reference-only"
                  ? item.maxGuests
                  : Number(accMaxGuests),
              description: accDescription.trim(),
              coordinates:
                item.bookingMode === "reference-only"
                  ? item.coordinates
                  : { lat: accLat, lng: accLng },
              amenities: accAmenities,
              roomTypes: accRoomTypes,
              isFeatured: accIsFeatured,
            };
          }
          return item;
        });
        await onUpdateAccommodations(updated);
        showNotification(`Updated accommodation: "${accName}"`);
      } else {
        const newAcc: Accommodation = {
          id: `stay-${Date.now()}`,
          name: accName.trim(),
          type: accType,
          image: accImage || CURATED_ACCOMMODATION_IMAGES[0].url,
          gallery: [accImage || CURATED_ACCOMMODATION_IMAGES[0].url],
          pricePerNight: Number(accPrice),
          rating: 0,
          reviewCount: 0,
          location: accLocation.trim(),
          contactPhone: accPhone.trim(),
          maxGuests: Number(accMaxGuests),
          description: accDescription.trim(),
          coordinates: { lat: accLat, lng: accLng },
          amenities: accAmenities,
          roomTypes:
            accRoomTypes.length > 0 ? accRoomTypes : ["Standard Guest Room"],
          isFeatured: accIsFeatured,
        };
        await onUpdateAccommodations([newAcc, ...accommodations]);
        showNotification(
          `Successfully registered new accommodation: "${accName}"`,
        );
      }
      setIsAccModalOpen(false);
    } catch (error) {
      setAdminError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccommodation = async (id: string, name: string) => {
    if (saving) return;
    setSaving(true);
    setAdminError(null);
    try {
      if (
        await confirm(
          `Are you sure you want to remove "${name}" from registered accommodations?`,
        )
      ) {
        const filtered = accommodations.filter((a) => a.id !== id);
        await onUpdateAccommodations(filtered);
        showNotification(`Removed accommodation: "${name}"`);
      }
    } catch (error) {
      setAdminError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const toggleAmenity = (amenity: string) => {
    if (accAmenities.includes(amenity)) {
      setAccAmenities(accAmenities.filter((a) => a !== amenity));
    } else {
      setAccAmenities([...accAmenities, amenity]);
    }
  };

  // HANDLERS FOR VERIFICATIONS
  const handleApproveApplicant = async (applicant: VerificationApplicant) => {
    if (saving) return;
    setSaving(true);
    setAdminError(null);
    try {
      const updated = verificationApplicants.map((a) => {
        if (a.id === applicant.id) {
          return {
            ...a,
            status: "APPROVED" as const,
            reviewedAt: new Date().toISOString().split("T")[0],
            notes: a.notes
              ? `${a.notes} (Approved by Tourism Admin)`
              : "Approved by Tourism Admin",
          };
        }
        return a;
      });
      await onUpdateVerificationApplicants(updated);
      showNotification(
        `Approved & Certified ${applicant.appliedRole === "host" ? "Homestay Partner Host" : "Tour Guide"}: ${applicant.fullName}`,
      );
    } catch (error) {
      setAdminError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const handleRejectApplicant = async (applicant: VerificationApplicant) => {
    if (saving) return;
    setSaving(true);
    setAdminError(null);
    try {
      const updated = verificationApplicants.map((a) => {
        if (a.id === applicant.id) {
          return {
            ...a,
            status: "REJECTED" as const,
            reviewedAt: new Date().toISOString().split("T")[0],
            notes:
              "Application marked for document resubmission / inspection review.",
          };
        }
        return a;
      });
      await onUpdateVerificationApplicants(updated);
      showNotification(
        `Updated status to REJECTED / RESUBMIT for ${applicant.fullName}`,
      );
    } catch (error) {
      setAdminError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const handleRevertToPending = async (applicant: VerificationApplicant) => {
    if (saving) return;
    setSaving(true);
    setAdminError(null);
    try {
      const updated = verificationApplicants.map((a) => {
        if (a.id === applicant.id) {
          return {
            ...a,
            status: "PENDING" as const,
            reviewedAt: undefined,
          };
        }
        return a;
      });
      await onUpdateVerificationApplicants(updated);
      showNotification(
        `Application returned to PENDING: ${applicant.fullName}`,
      );
    } catch (error) {
      setAdminError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  // SYSTEM PERMISSIONS TOGGLE
  const togglePermission = async (key: keyof SystemPermissions) => {
    if (saving) return;
    setSaving(true);
    setAdminError(null);
    try {
      const updated = {
        ...systemPermissions,
        [key]: !systemPermissions[key],
      };
      await onUpdateSystemPermissions(updated);
      showNotification(
        `System permission updated: ${key} is now ${updated[key] ? "ENABLED" : "DISABLED"}`,
      );
    } catch (error) {
      setAdminError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const handleResetPermissions = async () => {
    if (saving) return;
    setSaving(true);
    setAdminError(null);
    try {
      await onUpdateSystemPermissions(DEFAULT_SYSTEM_PERMISSIONS);
      showNotification(
        "System permissions reset to default recommended state.",
      );
    } catch (error) {
      setAdminError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  // Filtered lists
  const filteredLandmarks = attractions.filter((a) => {
    const matchesCat =
      landmarkCategoryFilter === "all" || a.category === landmarkCategoryFilter;
    const matchesQuery =
      !landmarkSearch.trim() ||
      a.name.toLowerCase().includes(landmarkSearch.toLowerCase()) ||
      a.locationName.toLowerCase().includes(landmarkSearch.toLowerCase()) ||
      a.description.toLowerCase().includes(landmarkSearch.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const filteredAccommodations = accommodations.filter((a) => {
    const matchesType = accTypeFilter === "all" || a.type === accTypeFilter;
    const matchesQuery =
      !accSearch.trim() ||
      a.name.toLowerCase().includes(accSearch.toLowerCase()) ||
      a.location.toLowerCase().includes(accSearch.toLowerCase()) ||
      a.description.toLowerCase().includes(accSearch.toLowerCase());
    return matchesType && matchesQuery;
  });

  const filteredApplicants = verificationApplicants.filter((app) => {
    const matchesStatus =
      verifStatusFilter === "ALL" || app.status === verifStatusFilter;
    const matchesRole =
      verifRoleFilter === "ALL" || app.appliedRole === verifRoleFilter;
    return matchesStatus && matchesRole;
  });

  const pendingCount = verificationApplicants.filter(
    (a) => a.status === "PENDING",
  ).length;
  const approvedCount = verificationApplicants.filter(
    (a) => a.status === "APPROVED",
  ).length;

  if (!isAdmin)
    return (
      <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-300 space-y-4">
        <h1 className="font-black text-2xl">Administrator access required</h1>
        <p>Sign in with an administrator account to manage island records.</p>
        <button
          onClick={onLoginAsAdmin}
          className="px-5 py-3 rounded-xl bg-teal-500 text-slate-950 font-bold">
          Sign in
        </button>
      </div>
    );
  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-16">
      {adminError && (
        <div role="alert" className="p-4 bg-rose-100 text-rose-900 rounded-xl">
          {adminError}
        </div>
      )}
      {saving && <p role="status">Saving changes…</p>}

      {/* Admin Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white p-6 sm:p-8 border border-teal-500/30 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-teal-500/20 text-teal-300 border border-teal-500/40 flex items-center gap-1.5 shadow-sm">
                <ShieldCheck className="w-4 h-4 text-teal-400" />
                MDRRMO & Tourism Administration Portal
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Concepcion (Sibale Island)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
              Website & Island Registry Management
            </h1>
            <p className="text-sm text-teal-100/80 max-w-2xl leading-relaxed">
              Curate island landmarks, manage homestays, verify certified tour
              guides and homestay hosts, and control platform access
              permissions.
            </p>
          </div>

          {/* Admin Status Pill / Unlock */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/15 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-teal-500/30 flex items-center justify-center font-black text-teal-300 border border-teal-400/30 shadow-inner">
                {currentUser?.initials || "A"}
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-white flex items-center gap-1">
                  {currentUser?.name || "Administrator"}
                  <Award className="w-3.5 h-3.5 text-teal-400" />
                </p>
                <p className="text-[11px] text-teal-200">
                  {isAdmin
                    ? "Full Tourism Admin Access"
                    : "Administrator sign-in required"}
                </p>
              </div>
            </div>

            {!isAdmin && (
              <button
                type="button"
                onClick={onLoginAsAdmin}
                className="px-3.5 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5" />
                <span>Sign in as administrator</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700/80 backdrop-blur-md">
        {[
          { id: "overview", label: "Dashboard Overview", icon: Activity },
          {
            id: "landmarks",
            label: `Landmarks (${attractions.length})`,
            icon: Palmtree,
          },
          {
            id: "accommodations",
            label: `Accommodations (${accommodations.length})`,
            icon: Home,
          },
          {
            id: "verifications",
            label: `Host & Guide Verifications (${pendingCount} Pending)`,
            icon: ShieldCheck,
            badge: pendingCount > 0 ? pendingCount : undefined,
          },
          {
            id: "permissions",
            label: "Feature Permissions & Access",
            icon: Settings,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = adminSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAdminSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer select-none ${
                isActive
                  ? "bg-white dark:bg-[#0b2d40] text-teal-800 dark:text-teal-300 shadow-md border border-slate-200 dark:border-slate-700"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white/40 dark:hover:bg-white/5"
              }`}>
              <Icon
                className={`w-4 h-4 ${isActive ? "text-teal-600 dark:text-teal-400" : "text-slate-400"}`}
              />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-black flex items-center justify-center animate-pulse">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 1. OVERVIEW DASHBOARD SUB-TAB */}
      {/* ========================================================================= */}
      <SlidingPanel tab={adminSubTab} order={["overview", "landmarks", "accommodations", "verifications", "permissions"]}>
      {adminSubTab === "overview" && (<AdminOverview
          isDarkMode={isDarkMode}
          attractions={attractions}
          accommodations={accommodations}
          pendingCount={pendingCount}
          approvedCount={approvedCount}
          systemPermissions={systemPermissions}
          openNewLandmarkModal={openNewLandmarkModal}
          openNewAccModal={openNewAccModal}
          setAdminSubTab={setAdminSubTab}
          verificationApplicants={verificationApplicants}
        />)}

      {/* ========================================================================= */}
      {/* 2. LANDMARKS & ATTRACTIONS SUB-TAB */}
      {/* ========================================================================= */}
      {adminSubTab === "landmarks" && (
        <div className="space-y-6 animate-fade-in">
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={landmarkSearch}
                  onChange={(e) => setLandmarkSearch(e.target.value)}
                  placeholder="Search landmarks by name, barangay, or tag..."
                  className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs sm:text-sm border transition-colors focus:outline-none focus:border-teal-500 ${
                    isDarkMode
                      ? "bg-[#0b2d40] border-slate-700 text-white placeholder:text-slate-500"
                      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 shadow-sm"
                  }`}
                />
              </div>

              <select
                value={landmarkCategoryFilter}
                onChange={(e) => setLandmarkCategoryFilter(e.target.value)}
                className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-bold border transition-colors focus:outline-none focus:border-teal-500 cursor-pointer ${
                  isDarkMode
                    ? "bg-[#0b2d40] border-slate-700 text-slate-200"
                    : "bg-white border-slate-300 text-slate-800 shadow-sm"
                }`}>
                <option value="all">All Categories</option>
                <option value="beach">🏖️ Beaches & Coves</option>
                <option value="landmark">🏛️ Heritage Landmarks</option>
                <option value="viewpoint">⛰️ Viewpoints & Summits</option>
                <option value="culture">🏺 Culture & Tradition</option>
                <option value="sanctuary">🐠 Marine Sanctuaries</option>
              </select>
            </div>

            <button
              onClick={openNewLandmarkModal}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white font-extrabold text-xs sm:text-sm shadow-md hover:shadow-teal-500/20 hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 active:scale-95">
              <Plus className="w-4 h-4" />
              <span>Add New Landmark</span>
            </button>
          </div>

          {/* Landmarks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLandmarks.map((landmark) => (
              <div
                key={landmark.id}
                className={`rounded-3xl border overflow-hidden flex flex-col transition-all duration-300 hover:shadow-xl ${
                  isDarkMode
                    ? "bg-[#0b2d40] border-slate-800 text-slate-100"
                    : "bg-white border-slate-200 text-slate-900 shadow-sm"
                }`}>
                {/* Photo preview */}
                <div className="relative h-48 w-full overflow-hidden group">
                  <img
                    src={landmark.image}
                    alt={landmark.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-black/60 backdrop-blur-md text-white border border-white/20">
                      {landmark.category}
                    </span>
                    {landmark.isPopular && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white flex items-center gap-1 shadow-sm">
                        <Sparkles className="w-3 h-3" /> Popular
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="font-extrabold text-base leading-snug drop-shadow-md">
                      {landmark.name}
                    </h3>
                    <p className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-teal-400" />
                      <span>{landmark.locationName}</span>
                    </p>
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {landmark.description}
                  </p>

                  <div className="space-y-2.5">
                    {/* Coordinates & Fees */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-slate-700/50">
                      <div>
                        <span className="text-slate-400 block font-semibold">
                          Entry Fee
                        </span>
                        <span className="font-bold text-teal-600 dark:text-teal-400">
                          {landmark.entryFee || "Free"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-semibold">
                          Best Hours
                        </span>
                        <span className="font-bold text-slate-700 dark:text-slate-200">
                          {landmark.bestTime || "Daytime"}
                        </span>
                      </div>
                    </div>

                    {/* Highlights tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {landmark.highlights?.slice(0, 3).map((h, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/20">
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      onClick={() => openEditLandmarkModal(landmark)}
                      className="flex-1 py-2 px-3 rounded-xl border border-teal-500/40 bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 font-extrabold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Info</span>
                    </button>

                    <button
                      onClick={() =>
                        handleDeleteLandmark(landmark.id, landmark.name)
                      }
                      className="p-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                      title="Delete landmark">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. ACCOMMODATIONS & HOMESTAYS SUB-TAB */}
      {/* ========================================================================= */}
      {adminSubTab === "accommodations" && (
        <div className="space-y-6 animate-fade-in">
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={accSearch}
                  onChange={(e) => setAccSearch(e.target.value)}
                  placeholder="Search homestays, resorts, contact..."
                  className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs sm:text-sm border transition-colors focus:outline-none focus:border-teal-500 ${
                    isDarkMode
                      ? "bg-[#0b2d40] border-slate-700 text-white placeholder:text-slate-500"
                      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 shadow-sm"
                  }`}
                />
              </div>

              <select
                value={accTypeFilter}
                onChange={(e) => setAccTypeFilter(e.target.value)}
                className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-bold border transition-colors focus:outline-none focus:border-teal-500 cursor-pointer ${
                  isDarkMode
                    ? "bg-[#0b2d40] border-slate-700 text-slate-200"
                    : "bg-white border-slate-300 text-slate-800 shadow-sm"
                }`}>
                <option value="all">All Types</option>
                <option value="homestay">🏡 Native Homestays</option>
                <option value="resort">🌴 Beach Resorts</option>
                <option value="cottage">🛖 Bamboo Cottages</option>
                <option value="inn">🏨 Local Inns</option>
              </select>
            </div>

            <button
              onClick={openNewAccModal}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white font-extrabold text-xs sm:text-sm shadow-md hover:shadow-teal-500/20 hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 active:scale-95">
              <Plus className="w-4 h-4" />
              <span>Add Accommodation</span>
            </button>
          </div>

          {/* Accommodations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAccommodations.map((acc) => (
              <div
                key={acc.id}
                className={`rounded-3xl border overflow-hidden flex flex-col transition-all duration-300 hover:shadow-xl ${
                  isDarkMode
                    ? "bg-[#0b2d40] border-slate-800 text-slate-100"
                    : "bg-white border-slate-200 text-slate-900 shadow-sm"
                }`}>
                {/* Photo preview */}
                <div className="relative h-48 w-full overflow-hidden group">
                  <img
                    src={acc.image}
                    alt={acc.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-indigo-900/80 backdrop-blur-md text-indigo-200 border border-indigo-500/40">
                      {acc.type}
                    </span>
                    {acc.isFeatured && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white flex items-center gap-1 shadow-sm">
                        <Sparkles className="w-3 h-3" /> Featured Host
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white flex items-end justify-between">
                    <div>
                      <h3 className="font-extrabold text-base leading-snug drop-shadow-md">
                        {acc.name}
                      </h3>
                      <p className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-teal-400" />
                        <span>{acc.location}</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-black text-teal-300">
                        {acc.pricePerNight === null
                          ? "Rates unconfirmed"
                          : `₱${acc.pricePerNight}`}
                      </span>
                      <span className="text-[10px] text-slate-300 block">
                        / night
                      </span>
                    </div>
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {acc.description}
                  </p>

                  <div className="space-y-2">
                    {/* Host Contact & Capacity */}
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-teal-500" />
                        <span className="font-semibold">
                          {acc.contactPhone || "Inquire at MDRRMO"}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 font-semibold">
                        <Users className="w-3.5 h-3.5 text-indigo-500" />
                        <span>
                          {acc.maxGuests === null
                            ? "Capacity unconfirmed"
                            : `Max ${acc.maxGuests} Guests`}
                        </span>
                      </span>
                    </div>

                    {/* Amenities pills */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {acc.amenities?.map((amenity, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      onClick={() => openEditAccModal(acc)}
                      className="flex-1 py-2 px-3 rounded-xl border border-teal-500/40 bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 font-extrabold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Homestay</span>
                    </button>

                    <button
                      onClick={() =>
                        handleDeleteAccommodation(acc.id, acc.name)
                      }
                      className="p-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                      title="Delete accommodation">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. PARTNER & GUIDE VERIFICATION DESK SUB-TAB */}
      {/* ========================================================================= */}
      {adminSubTab === "verifications" && (<AdminVerifications
          setVerifStatusFilter={setVerifStatusFilter}
          verifStatusFilter={verifStatusFilter}
          isDarkMode={isDarkMode}
          verifRoleFilter={verifRoleFilter}
          setVerifRoleFilter={setVerifRoleFilter}
          filteredApplicants={filteredApplicants}
          handleApproveApplicant={handleApproveApplicant}
          handleRejectApplicant={handleRejectApplicant}
          handleRevertToPending={handleRevertToPending}
        />)}

      {/* ========================================================================= */}
      {/* 5. SYSTEM PERMISSIONS & ACCESS CONTROL SUB-TAB */}
      {/* ========================================================================= */}
      {adminSubTab === "permissions" && (<AdminPermissions
          handleResetPermissions={handleResetPermissions}
          systemPermissions={systemPermissions}
          isDarkMode={isDarkMode}
          saving={saving}
          togglePermission={togglePermission}
        />)}

      {/* ========================================================================= */}
      </SlidingPanel>
      {confirmationDialog}
      {/* MODAL: ADD / EDIT LANDMARK */}
      {/* ========================================================================= */}
      <SurfacePresence>{isLandmarkModalOpen && (
        <LandmarkEditor
          editingLandmarkId={editingLandmarkId}
          isDarkMode={isDarkMode}
          saving={saving}
          adminError={adminError}
          setIsLandmarkModalOpen={setIsLandmarkModalOpen}
          handleSaveLandmark={handleSaveLandmark}
          lmName={lmName}
          setLmName={setLmName}
          lmCategory={lmCategory}
          setLmCategory={setLmCategory}
          lmLocation={lmLocation}
          setLmLocation={setLmLocation}
          lmImage={lmImage}
          setLmImage={setLmImage}
          lmDescription={lmDescription}
          setLmDescription={setLmDescription}
          setLmLat={setLmLat}
          setLmLng={setLmLng}
          lmLat={lmLat}
          lmLng={lmLng}
          lmEntryFee={lmEntryFee}
          setLmEntryFee={setLmEntryFee}
          lmBestTime={lmBestTime}
          setLmBestTime={setLmBestTime}
          lmHighlightInput={lmHighlightInput}
          setLmHighlightInput={setLmHighlightInput}
          handleAddHighlightTag={handleAddHighlightTag}
          lmHighlights={lmHighlights}
          handleRemoveHighlightTag={handleRemoveHighlightTag}
          lmIsPopular={lmIsPopular}
          setLmIsPopular={setLmIsPopular}
        />
      )}</SurfacePresence>

      {/* ========================================================================= */}
      {/* MODAL: ADD / EDIT ACCOMMODATION */}
      {/* ========================================================================= */}
      <SurfacePresence>{isAccModalOpen && (
        <AccommodationEditor
          editingAccId={editingAccId}
          isDarkMode={isDarkMode}
          saving={saving}
          adminError={adminError}
          setIsAccModalOpen={setIsAccModalOpen}
          handleSaveAccommodation={handleSaveAccommodation}
          accName={accName}
          setAccName={setAccName}
          accType={accType}
          setAccType={setAccType}
          accPrice={accPrice}
          setAccPrice={setAccPrice}
          accMaxGuests={accMaxGuests}
          setAccMaxGuests={setAccMaxGuests}
          accLocation={accLocation}
          setAccLocation={setAccLocation}
          accPhone={accPhone}
          setAccPhone={setAccPhone}
          accImage={accImage}
          setAccImage={setAccImage}
          accDescription={accDescription}
          setAccDescription={setAccDescription}
          accAmenities={accAmenities}
          toggleAmenity={toggleAmenity}
          accIsFeatured={accIsFeatured}
          setAccIsFeatured={setAccIsFeatured}
        />
      )}</SurfacePresence>
    </div>
  );
}
