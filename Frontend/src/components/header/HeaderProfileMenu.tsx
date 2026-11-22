import React from "react";
import { ChevronRight, FileText, Home, LogOut, ShieldCheck, Users, Wifi, WifiOff } from "lucide-react";
import { Popover } from "../Popover";
import { ThemeControl } from "../ThemeControl";
import type { HeaderProfileMenuProps } from "./HeaderAccountProps";

export function HeaderProfileMenu({ profilePanelId, profileTriggerId, userMenuOpen, setUserMenuOpen, isDarkMode, currentUser, setIsOffline, isOffline, themePreference, setThemePreference, setActiveTab, unreadMessagesCount, onLogout }: HeaderProfileMenuProps): React.JSX.Element {
  return (<Popover id={profilePanelId} triggerId={profileTriggerId} open={userMenuOpen} onOpenChange={setUserMenuOpen}
    className={`w-72 sm:w-80 rounded-2xl border p-4 animate-fade-in shadow-[0_20px_50px_rgba(0,0,0,0.22)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.8)] ${isDarkMode
        ? "bg-[#0b2d40] border-slate-700/80 text-slate-100"
        : "bg-white border-slate-200 text-slate-900"
      }`}>
    {/* User Profile Card Header */}
    <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-teal-600 to-cyan-500 text-white flex items-center justify-center font-black text-lg shadow-md shrink-0">
          {currentUser.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
              {currentUser.name}
            </h4>
            {currentUser.isVerified && (
              <ShieldCheck
                className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0"
                aria-label="Verified account"
              />
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-medium">
            {currentUser.email}
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-800 dark:text-teal-300 font-bold border border-teal-500/30 truncate">
              {currentUser.badge}
            </span>
          </div>
        </div>
      </div>
    </div>

    {/* System & Mode Controls (Online/Offline + Night Mode) */}
    <div className="py-3 space-y-2 border-b border-slate-100 dark:border-slate-800">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
        System Preferences
      </p>

      {/* Online / Offline Toggle Option */}
      <ConnectionModeControl isOffline={isOffline} isDarkMode={isDarkMode} setIsOffline={setIsOffline} />

      <ThemeControl value={themePreference} onChange={setThemePreference} />

    </div>

    {/* Quick User Shortcuts */}
    <div className="py-3 space-y-1 border-b border-slate-100 dark:border-slate-800">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1 mb-1">
        Traveler Shortcuts
      </p>

      <button
        onClick={() => {
          setActiveTab("documents");
          setUserMenuOpen(false);
        }}
        className="w-full flex items-center justify-between p-2 rounded-xl text-left text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200 transition-colors no-underline hover:no-underline focus:outline-none">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>My Offline Passes & Vault</span>
        </div>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
      </button>

      <button
        onClick={() => {
          setActiveTab("stay");
          setUserMenuOpen(false);
        }}
        className="w-full flex items-center justify-between p-2 rounded-xl text-left text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200 transition-colors no-underline hover:no-underline focus:outline-none">
        <div className="flex items-center gap-2">
          <Home className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>Homestay Bookings</span>
        </div>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
      </button>

      <button
        onClick={() => {
          setActiveTab("group");
          setUserMenuOpen(false);
        }}
        className="w-full flex items-center justify-between p-2 rounded-xl text-left text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200 transition-colors no-underline hover:no-underline focus:outline-none">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Travel Group Chat</span>
        </div>
        {unreadMessagesCount > 0 && (
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-white font-bold">
            {unreadMessagesCount} new
          </span>
        )}
      </button>

      <button
        onClick={() => {
          setActiveTab("admin");
          setUserMenuOpen(false);
        }}
        className="w-full flex items-center justify-between p-2 rounded-xl text-left text-xs font-bold bg-teal-500/10 hover:bg-teal-500/20 text-teal-800 dark:text-teal-300 transition-colors no-underline hover:no-underline focus:outline-none border border-teal-500/20">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>Island Admin Portal & Registry</span>
        </div>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-500 text-slate-950 font-black">
          Admin
        </span>
      </button>
    </div>

    {/* LOGOUT BUTTON */}
    <div className="pt-2.5">
      <button
        onClick={() => {
          setUserMenuOpen(false);
          onLogout();
        }}
        className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 font-extrabold text-xs transition-colors cursor-pointer border border-rose-200 dark:border-rose-500/30">
        <LogOut className="w-4 h-4 text-rose-600 dark:text-rose-400" />
        <span>Log Out of Sibale Account</span>
      </button>
    </div>
  </Popover>);
}

function ConnectionModeControl({ isOffline, isDarkMode, setIsOffline }: Pick<HeaderProfileMenuProps, "isOffline" | "isDarkMode" | "setIsOffline">): React.JSX.Element {
  const styles = connectionModeStyles(isOffline, isDarkMode);
  return (<div
    onClick={() => setIsOffline(!isOffline)}
    className={styles.container}>
    <div className="flex items-center gap-2.5">
      <div
        className={styles.icon}>
        {!isOffline ? (
          <Wifi className="w-4 h-4" />
        ) : (
          <WifiOff className="w-4 h-4" />
        )}
      </div>
      <div>
        <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <span>Connection Mode</span>
          <span
            className={styles.badge}>
            {!isOffline ? "Online" : "Offline"}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {!isOffline
            ? "Account data syncs with the server"
            : "Device notes available; network features need internet"}
        </p>
      </div>
    </div>

    {/* Custom Switch pill */}
    <div
      className={styles.track}>
      <div
        className={styles.thumb}
      />
    </div>
  </div>);
}

function connectionModeStyles(isOffline: boolean, isDarkMode: boolean) {
  return {
    container: `flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer select-none no-underline hover:no-underline ${!isOffline
        ? isDarkMode
          ? "bg-emerald-500/10 border-emerald-500/30 text-slate-100 hover:bg-emerald-500/15"
          : "bg-emerald-50/70 border-emerald-200 text-emerald-950 hover:bg-emerald-50"
        : isDarkMode
          ? "bg-amber-500/15 border-amber-500/40 text-amber-200 hover:bg-amber-500/20"
          : "bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100/80"
      }`,
    icon: `p-1.5 rounded-lg ${!isOffline ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/20 text-amber-600 dark:text-amber-400"}`,
    badge: `text-[10px] px-1.5 py-0.2 rounded-full font-bold ${!isOffline ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"}`,
    track: `w-9 h-5 rounded-full p-0.5 transition-colors ${!isOffline ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"}`,
    thumb: `w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${!isOffline ? "translate-x-4" : "translate-x-0"}`,
  };
}
