import React from "react";
import { Settings, RefreshCw, MessageSquare, Home, Calendar, Sparkles, Users, ShieldCheck, ShieldAlert, Lock, AlertTriangle } from "lucide-react";
import type { SystemPermissions } from "../../types";

interface AdminPermissionsProps {
  handleResetPermissions: () => Promise<void>;
  systemPermissions: SystemPermissions;
  isDarkMode: boolean;
  saving: boolean;
  togglePermission: (key: keyof SystemPermissions) => Promise<void>;
}

export function AdminPermissions({ handleResetPermissions, systemPermissions, isDarkMode, saving, togglePermission }: AdminPermissionsProps): React.JSX.Element {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/40 via-slate-900 to-teal-950/40 border border-purple-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-purple-400" />
            <span>Feature Access & System Permissions Matrix</span>
          </h2>
          <p className="text-xs text-purple-200/80 mt-1 max-w-2xl">
            Configure global and role-specific platform toggles. Changes
            take effect across all traveler sessions in real-time.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetPermissions}
          className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset to Defaults</span>
        </button>
      </div>

      {/* Permissions Matrix Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            key: "enableGroupChat" as const,
            title: "Island Group Chat & Guide Channel",
            desc: "Allow travelers to exchange live messages, sea condition alerts, and meet other island explorers.",
            icon: MessageSquare,
            color: "teal",
          },
          {
            key: "enableHomestayBooking" as const,
            title: "Direct Homestay Reservation System",
            desc: "Enable booking requests, room type selections, and native lodging schedules.",
            icon: Home,
            color: "indigo",
          },
          {
            key: "enableCloudVault" as const,
            title: "Offline Cloud Vault & Travel Calendar",
            desc: "Allow travelers to store offline boarding passes, itineraries, and environmental permits.",
            icon: Calendar,
            color: "cyan",
          },
          {
            key: "enablePublicReviews" as const,
            title: "Public Landmark & Stay Reviews System",
            desc: "Allow community reviews, photo ratings, and travel tips for Sibale attractions.",
            icon: Sparkles,
            color: "amber",
          },
          {
            key: "enableSocialCommunityStream" as const,
            title: "Social Community Feed & Photo Stream",
            desc: "Allow travelers and residents to publish sunset photos, travel stories, and local highlights.",
            icon: Users,
            color: "purple",
          },
          {
            key: "enableAiConcierge" as const,
            title: "Curated Island Guide",
            desc: "Enable 24/7 intelligent tourist guidance, ferry schedules, and cultural Asi dialect translations.",
            icon: Sparkles,
            color: "emerald",
          },
          {
            key: "allowOnlyVerifiedGuidesToMessage" as const,
            title: "Restrict Broadcast Chat to Certified Guides Only",
            desc: "When enabled, only guides with approved DOT licenses can send official broadcast announcements.",
            icon: ShieldCheck,
            color: "blue",
          },
          {
            key: "allowOnlyVerifiedHostsToAcceptBookings" as const,
            title: "Require Verified Partner Status for Homestay Bookings",
            desc: "Enforces municipal safety standards before homestays can accept reservations.",
            icon: ShieldAlert,
            color: "rose",
          },
          {
            key: "requireLoginForReviews" as const,
            title: "Signed-In Account Required for Reviews",
            desc: "Always enabled. Reviews require a signed-in account.",
            icon: Lock,
            color: "slate",
          },
          {
            key: "maintenanceMode" as const,
            title: "Island-Wide Maintenance Read-Only Mode",
            desc: "Puts all interactive booking and messaging forms into a temporary read-only state.",
            icon: AlertTriangle,
            color: "amber",
          },
        ].map((item) => {
          const Icon = item.icon;
          const isEnabled =
            item.key === "requireLoginForReviews" ||
            systemPermissions[item.key];
          return (
            <div
              key={item.key}
              className={`p-5 rounded-3xl border transition-all ${isDarkMode
                ? "bg-[#0b2d40] border-slate-800"
                : "bg-white border-slate-200 shadow-sm"
                } flex items-start justify-between gap-4`}>
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${isEnabled
                    ? "bg-teal-500/20 text-teal-600 dark:text-teal-400"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                    }`}>
                  <Icon className="w-5 h-5" />
                </div>

                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>

              {/* Switch Toggle */}
              <button
                type="button"
                disabled={saving || item.key === "requireLoginForReviews"}
                aria-label={item.title}
                aria-pressed={isEnabled}
                onClick={() => togglePermission(item.key)}
                className={`w-12 h-6.5 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${isEnabled
                  ? "bg-teal-600"
                  : "bg-slate-300 dark:bg-slate-700"
                  }`}>
                <div
                  className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transition-transform duration-200 ${isEnabled ? "translate-x-5.5" : "translate-x-0"
                    }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
