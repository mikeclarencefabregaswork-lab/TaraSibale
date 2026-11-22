import React from "react";
import { ShieldCheck, Home, Compass, Palmtree, MapPin, Phone, FileText, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import type { VerificationApplicant } from "../../types";

interface AdminVerificationsProps {
  setVerifStatusFilter: React.Dispatch<React.SetStateAction<"PENDING" | "APPROVED" | "REJECTED" | "ALL">>;
  verifStatusFilter: "PENDING" | "APPROVED" | "REJECTED" | "ALL";
  isDarkMode: boolean;
  verifRoleFilter: "host" | "guide" | "ALL";
  setVerifRoleFilter: React.Dispatch<React.SetStateAction<"host" | "guide" | "ALL">>;
  filteredApplicants: VerificationApplicant[];
  handleApproveApplicant: (applicant: VerificationApplicant) => Promise<void>;
  handleRejectApplicant: (applicant: VerificationApplicant) => Promise<void>;
  handleRevertToPending: (applicant: VerificationApplicant) => Promise<void>;
}

export function AdminVerifications({ setVerifStatusFilter, verifStatusFilter, isDarkMode, verifRoleFilter, setVerifRoleFilter, filteredApplicants, handleApproveApplicant, handleRejectApplicant, handleRevertToPending }: AdminVerificationsProps): React.JSX.Element {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Filter bar */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-teal-900/40 via-slate-900 to-indigo-900/40 border border-teal-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-teal-400" />
            <span>
              Certified Homestay Host & Tour Guide Verification Station
            </span>
          </h2>
          <p className="text-xs text-teal-200/80 mt-1 max-w-2xl">
            Verify DOT accreditation, Barangay clearances, marine safety
            licenses, and award official verified badges to island partners.
          </p>
        </div>

        {/* Helper buttons to generate demo applicants */}
        <div className="flex flex-wrap items-center gap-2"></div>
      </div>

      {/* Status and Role Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((status) => (
            <button
              key={status}
              onClick={() => setVerifStatusFilter(status as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${verifStatusFilter === status
                ? "bg-teal-600 text-white shadow-md"
                : isDarkMode
                  ? "bg-white/5 border border-slate-700 text-slate-300 hover:bg-white/10"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}>
              {status === "ALL" ? "All Status" : status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">
            Filter Role:
          </span>
          <select
            value={verifRoleFilter}
            onChange={(e) => setVerifRoleFilter(e.target.value as any)}
            className={`py-1.5 px-3 rounded-xl text-xs font-bold border ${isDarkMode
              ? "bg-[#0b2d40] border-slate-700 text-slate-200"
              : "bg-white border-slate-300 text-slate-800"
              }`}>
            <option value="ALL">All Partner Types</option>
            <option value="host">🏡 Homestay Partner Hosts</option>
            <option value="guide">🧭 Local Certified Tour Guides</option>
          </select>
        </div>
      </div>

      {/* Applicants List */}
      <div className="space-y-4">
        {filteredApplicants.length === 0 ? (
          <div
            className={`p-12 text-center rounded-3xl border ${isDarkMode ? "bg-[#0b2d40] border-slate-800" : "bg-white border-slate-200"}`}>
            <ShieldCheck className="w-12 h-12 text-slate-400 mx-auto mb-3 opacity-50" />
            <h3 className="font-bold text-base text-slate-700 dark:text-slate-300">
              No verification applicants match this filter
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Use the quick generator above to create test applicants.
            </p>
          </div>
        ) : (
          filteredApplicants.map((app) => (
            <div
              key={app.id}
              className={`p-6 rounded-3xl border transition-all duration-300 ${verificationCardColors(app.status, isDarkMode)}`}>
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                {/* Applicant Profile Details */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-600 to-cyan-500 text-white font-black text-xl flex items-center justify-center shrink-0 shadow-md overflow-hidden">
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

                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black text-slate-900 dark:text-white">
                        {app.fullName}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-black flex items-center gap-1 ${app.appliedRole === "host"
                          ? "bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30"
                          : "bg-teal-500/20 text-teal-700 dark:text-teal-300 border border-teal-500/30"
                          }`}>
                        {app.appliedRole === "host" ? (
                          <Home className="w-3.5 h-3.5" />
                        ) : (
                          <Compass className="w-3.5 h-3.5" />
                        )}
                        {app.appliedRole === "host"
                          ? "Homestay Partner Host"
                          : "Local Certified Tour Guide"}
                      </span>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-black ${app.status === "APPROVED"
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                          : app.status === "REJECTED"
                            ? "bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30"
                            : "bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                          }`}>
                        {app.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Palmtree className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                        <span className="font-semibold">
                          {app.businessOrTitleName}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{app.barangay}, Concepcion</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{app.phone}</span>
                      </div>
                    </div>

                    {/* Document Verification Box */}
                    <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-slate-700/60 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5" />
                          {app.documentType}
                        </span>
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold">
                          ID: {app.accreditationNumber || "PENDING-REG"}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                        {app.documentSummary}
                      </p>
                      {app.notes && (
                        <p className="text-[11px] text-amber-700 dark:text-amber-300 font-medium italic pt-1 border-t border-slate-200 dark:border-slate-700">
                          Admin Notes: {app.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Verification Action Buttons */}
                <VerificationActions app={app} handleApproveApplicant={handleApproveApplicant} handleRejectApplicant={handleRejectApplicant} handleRevertToPending={handleRevertToPending} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function VerificationActions({ app, handleApproveApplicant, handleRejectApplicant, handleRevertToPending }: Pick<AdminVerificationsProps,
  "handleApproveApplicant" | "handleRejectApplicant" | "handleRevertToPending"> & { app: VerificationApplicant }): React.JSX.Element {
  return (<div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 justify-center">
    {app.status !== "APPROVED" && (
      <button
        type="button"
        onClick={() => handleApproveApplicant(app)}
        className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95">
        <CheckCircle2 className="w-4 h-4" />
        <span>Approve & Certify</span>
      </button>
    )}

    {app.status !== "REJECTED" && (
      <button
        type="button"
        onClick={() => handleRejectApplicant(app)}
        className="px-4 py-2 rounded-2xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-500/30 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95">
        <XCircle className="w-3.5 h-3.5" />
        <span>Reject / Resubmit</span>
      </button>
    )}

    {app.status !== "PENDING" && (
      <button
        type="button"
        onClick={() => handleRevertToPending(app)}
        className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-all">
        <RefreshCw className="w-3 h-3" />
        <span>Revert to Pending</span>
      </button>
    )}
  </div>);
}

function verificationCardColors(status: VerificationApplicant["status"], isDarkMode: boolean) {
  if (status === "PENDING") {
    return isDarkMode ? "bg-[#0b2d40] border-amber-500/40 shadow-lg" : "bg-amber-50/40 border-amber-300 shadow-md";
  }
  return isDarkMode ? "bg-[#0b2d40] border-slate-800" : "bg-white border-slate-200 shadow-sm";
}
