import type { HeaderProfileMenuProps } from "./HeaderAccountProps";
import React, { useState } from "react";
import { ChevronDown, LogIn, UserPlus } from "lucide-react";
import { ThemeControl } from "../ThemeControl";
import { HeaderProfileMenu } from "./HeaderProfileMenu";
import type { HeaderAccountControlsProps } from "./HeaderAccountProps";

export function HeaderAccountControls({ profilePanelId, profileTriggerId, isDarkMode, currentUser, setIsOffline, isOffline, themePreference, setThemePreference, setActiveTab, unreadMessagesCount, onLogout, onOpenAuth }: HeaderAccountControlsProps): React.JSX.Element {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  return (<>{currentUser ? (
    /* User Credentials & Settings Dropdown Trigger Button */
    <HeaderProfileButton currentUser={currentUser} isDarkMode={isDarkMode} isOffline={isOffline} profileTriggerId={profileTriggerId} profilePanelId={profilePanelId} userMenuOpen={userMenuOpen} setUserMenuOpen={setUserMenuOpen} />
  ) : (
    <div className="flex items-center gap-1 sm:gap-1.5">
      <ThemeControl value={themePreference} onChange={setThemePreference} />

      <button
        onClick={() => onOpenAuth("login")}
        aria-label="Sign In"
        title="Sign In"
        className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-full border border-teal-500/40 bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 font-extrabold text-xs transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95">
        <LogIn className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Sign In</span>
      </button>

      <button
        onClick={() => onOpenAuth("signup")}
        className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs transition-all cursor-pointer shadow-md hover:shadow-teal-500/20 active:scale-95">
        <UserPlus className="w-3.5 h-3.5" />
        <span>Register</span>
      </button>
    </div>
  )}
    {currentUser && <HeaderProfileMenu
      profilePanelId={profilePanelId}
      profileTriggerId={profileTriggerId}
      userMenuOpen={userMenuOpen}
      setUserMenuOpen={setUserMenuOpen}
      isDarkMode={isDarkMode}
      currentUser={currentUser}
      setIsOffline={setIsOffline}
      isOffline={isOffline}
      themePreference={themePreference}
      setThemePreference={setThemePreference}
      setActiveTab={setActiveTab}
      unreadMessagesCount={unreadMessagesCount}
      onLogout={onLogout}
    />}</>);
}

function HeaderProfileButton({ currentUser, isDarkMode, isOffline, profileTriggerId, profilePanelId, userMenuOpen, setUserMenuOpen }: Pick<HeaderProfileMenuProps,
  "currentUser" | "isDarkMode" | "isOffline" | "profileTriggerId" | "profilePanelId" | "userMenuOpen" | "setUserMenuOpen">): React.JSX.Element {
  const status = isOffline
    ? { label: "Offline", ring: "bg-amber-500 ring-1 ring-amber-400/50", text: "text-amber-700 dark:text-amber-400", dot: "bg-amber-500" }
    : { label: "Online", ring: "bg-emerald-500 ring-1 ring-emerald-400/50", text: "text-emerald-700 dark:text-emerald-400", dot: "bg-emerald-500" };
  return (<button
    id={profileTriggerId} aria-controls={profilePanelId} aria-expanded={userMenuOpen}
    onClick={() => setUserMenuOpen(!userMenuOpen)}
    className={`flex items-center gap-2.5 sm:gap-3 pl-2 sm:pl-2.5 pr-3.5 sm:pr-4 py-1.5 rounded-full border transition-all cursor-pointer shadow-sm no-underline hover:no-underline focus:outline-none select-none ${userMenuOpen
        ? isDarkMode
          ? "bg-teal-500/20 border-teal-500/50 text-white shadow-[0_0_15px_rgba(46,196,182,0.25)]"
          : "bg-teal-50 border-teal-500 text-teal-900 shadow-md ring-2 ring-teal-500/20"
        : isDarkMode
          ? "border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 hover:border-white/25"
          : "border-slate-300 bg-white hover:bg-slate-50 text-slate-800 hover:border-slate-400"
      }`}
    title="User Profile & Settings">
    {/* User Avatar with Status Indicator Dot */}
    <div className="relative shrink-0">
      <div className="w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-full bg-gradient-to-tr from-teal-600 via-teal-500 to-cyan-400 text-white flex items-center justify-center font-black text-xs sm:text-sm shadow-sm">
        {currentUser.initials}
      </div>
      {/* Active online/offline dot */}
      <span
        className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 ${isDarkMode ? "border-[#061e2c]" : "border-white"
          } ${status.ring}`}
        title={status.label}
      />
    </div>

    {/* Desktop User Label with wider spacing */}
    <div className="hidden sm:flex flex-col text-left leading-tight min-w-[70px]">
      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 tracking-tight">
        {currentUser.shortName}
      </span>
      <span
        className={`text-[10px] font-semibold flex items-center gap-1 ${status.text
          }`}>
        <span
          className={`w-1.5 h-1.5 rounded-full ${status.dot}`}
        />
        {status.label}
      </span>
    </div>

    <ChevronDown
      className={`w-4 h-4 transition-transform duration-200 shrink-0 ${userMenuOpen ? "rotate-180 text-teal-600 dark:text-teal-400" : "text-slate-500"}`}
    />
  </button>);
}
