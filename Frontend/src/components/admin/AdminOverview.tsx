import React from "react";
import { Palmtree, Home, ShieldAlert, CheckCircle2, Plus, ShieldCheck, Settings, ChevronRight } from "lucide-react";
import type { Attraction, Accommodation, VerificationApplicant, SystemPermissions } from "../../types";

interface AdminOverviewProps {
  isDarkMode: boolean;
  attractions: Attraction[];
  accommodations: Accommodation[];
  pendingCount: number;
  approvedCount: number;
  systemPermissions: SystemPermissions;
  openNewLandmarkModal: () => void;
  openNewAccModal: () => void;
  setAdminSubTab: React.Dispatch<React.SetStateAction<"accommodations" | "overview" | "landmarks" | "verifications" | "permissions">>;
  verificationApplicants: VerificationApplicant[];
}

export function AdminOverview({ isDarkMode, attractions, accommodations, pendingCount, approvedCount, systemPermissions, openNewLandmarkModal, openNewAccModal, setAdminSubTab, verificationApplicants }: AdminOverviewProps): React.JSX.Element {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Key Metric Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div
          className={`p-5 rounded-3xl border transition-all ${isDarkMode ? "bg-[#0b2d40] border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Landmarks
            </span>
            <div className="w-10 h-10 rounded-2xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Palmtree className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {attractions.length}
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Attractions Online
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            {attractions.filter((a) => a.category === "beach").length}{" "}
            Beaches,{" "}
            {attractions.filter((a) => a.category === "landmark").length}{" "}
            Historical Sites
          </p>
        </div>

        <div
          className={`p-5 rounded-3xl border transition-all ${isDarkMode ? "bg-[#0b2d40] border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Accommodations
            </span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Home className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {accommodations.length}
            </span>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Homestays & Inns
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            {accommodations.filter((a) => a.type === "homestay").length}{" "}
            Native Homestays,{" "}
            {accommodations.filter((a) => a.isFeatured).length} Featured
          </p>
        </div>

        <div
          className={`p-5 rounded-3xl border transition-all ${isDarkMode ? "bg-[#0b2d40] border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Pending Verifications
            </span>
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-600 dark:text-amber-400">
              {pendingCount}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Applications Waiting
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            {approvedCount} Certified Partners on Island
          </p>
        </div>

        <div
          className={`p-5 rounded-3xl border transition-all ${isDarkMode ? "bg-[#0b2d40] border-slate-800" : "bg-white border-slate-200 shadow-sm"}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              System Health
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
              Administrator Session
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            {
              Object.entries(systemPermissions).filter(
                ([key, enabled]) => key.startsWith("enable") && enabled,
              ).length
            }{" "}
            features enabled
          </p>
        </div>
      </div>

      {/* Quick Action Station */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div
          className={`lg:col-span-2 p-6 rounded-3xl border ${isDarkMode ? "bg-[#0b2d40] border-slate-800" : "bg-white border-slate-200 shadow-sm"} space-y-4`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                Admin Quick Action Station
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct shortcuts to modify island inventory and verify
                applicants.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={openNewLandmarkModal}
              className="p-4 rounded-2xl border border-teal-500/30 bg-teal-500/10 hover:bg-teal-500/20 text-left transition-all cursor-pointer group flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-teal-500 text-white shadow-md group-hover:scale-110 transition-transform">
                <Plus className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-teal-950 dark:text-teal-200">
                  Add New Landmark
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Publish beach, mountain summit, ruins or cave to map
                </p>
              </div>
            </button>

            <button
              onClick={openNewAccModal}
              className="p-4 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-left transition-all cursor-pointer group flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-500 text-white shadow-md group-hover:scale-110 transition-transform">
                <Plus className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-indigo-950 dark:text-indigo-200">
                  Add Accommodation
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  List new homestay, resort cottage, or native inn
                </p>
              </div>
            </button>

            <button
              onClick={() => setAdminSubTab("verifications")}
              className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-left transition-all cursor-pointer group flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500 text-white shadow-md group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-amber-950 dark:text-amber-200">
                  Review Verifications
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {pendingCount} pending applications awaiting inspection
                  review
                </p>
              </div>
            </button>

            <button
              onClick={() => setAdminSubTab("permissions")}
              className="p-4 rounded-2xl border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-left transition-all cursor-pointer group flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500 text-white shadow-md group-hover:scale-110 transition-transform">
                <Settings className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-purple-950 dark:text-purple-200">
                  Access Matrix
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Configure feature access for guides, hosts, and travelers
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Verification Spotlight */}
        <div
          className={`p-6 rounded-3xl border ${isDarkMode ? "bg-[#0b2d40] border-slate-800" : "bg-white border-slate-200 shadow-sm"} space-y-4`}>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-500" />
            Latest Partner Queue
          </h3>

          <div className="space-y-3">
            {verificationApplicants.slice(0, 3).map((app) => (
              <div
                key={app.id}
                className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700/70 bg-slate-50 dark:bg-white/5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-slate-300 dark:bg-slate-700 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                    {app.avatar ? (
                      <img
                        src={app.avatar}
                        alt={app.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      app.fullName[0]
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {app.fullName}
                    </p>
                    <p className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold truncate">
                      {app.appliedRole === "host"
                        ? "Homestay Partner Host"
                        : "Tour Guide"}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${app.status === "APPROVED"
                    ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                    : app.status === "REJECTED"
                      ? "bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                      : "bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                    }`}>
                  {app.status}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() => setAdminSubTab("verifications")}
            className="w-full py-2 rounded-xl border border-teal-500/30 text-teal-600 dark:text-teal-400 text-xs font-bold hover:bg-teal-50 dark:hover:bg-teal-500/10 transition-colors flex items-center justify-center gap-1 cursor-pointer">
            <span>View All Verifications</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
