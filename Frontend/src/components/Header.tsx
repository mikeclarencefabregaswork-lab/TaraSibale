import { HeaderNotifications } from "./header/HeaderNotifications";
import { HeaderNavigation } from "./header/HeaderNavigation";
import { HeaderAccountControls } from "./header/HeaderAccountControls";
import { AnimatedSurface, SurfacePresence } from "./SurfacePresence";

import type { ThemePreference } from "../theme";
import { Search, WifiOff } from "lucide-react";
import React, { useId, useState } from "react";
import { AppNotification, UserProfile } from "../types";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDarkMode: boolean;
  themePreference: ThemePreference;
  setThemePreference: (value: ThemePreference) => void;
  isOffline: boolean;
  setIsOffline: (val: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  unreadMessagesCount: number;
  currentUser: UserProfile | null;
  onOpenAuth: (mode?: "login" | "signup") => void;
  onLogout: () => void;
  notifications?: AppNotification[];
  setNotifications?: React.Dispatch<React.SetStateAction<AppNotification[]>>;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isDarkMode,
  themePreference,
  setThemePreference,
  isOffline,
  setIsOffline,
  searchQuery,
  setSearchQuery,
  unreadMessagesCount,
  currentUser,
  onOpenAuth,
  onLogout,
  notifications,
  setNotifications,
}) => {

  const [showMobileSearch, setShowMobileSearch] = useState(false);


  const instanceId = useId();
  const notificationTriggerId = `${instanceId}-notifications-trigger`;
  const notificationPanelId = `${instanceId}-notifications`;
  const profileTriggerId = `${instanceId}-profile-trigger`;
  const profilePanelId = `${instanceId}-profile`;
  const toolsTriggerId = `${instanceId}-tools-trigger`;
  const toolsPanelId = `${instanceId}-tools`;



  return (
    <>
      {/* Top Header Bar */}
      <header
        className={`sticky top-0 z-40 transition-all border-b shadow-sm isolate ${
          isDarkMode
            ? "bg-[#061e2c] border-white/10 text-slate-100"
            : "bg-white border-slate-200 text-slate-800"
        }`}>
        {/* Top Banner Alert Bar if offline */}
        {isOffline && (
          <div className="bg-amber-600 text-white px-4 py-1.5 text-xs sm:text-sm font-medium flex items-center justify-between border-b border-amber-500">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 animate-pulse" />
              <span>
                <strong>Offline Mode Active:</strong> Reading cached maps,
                guides, & documents.
              </span>
            </div>
            <button
              onClick={() => setIsOffline(false)}
              className="underline hover:text-amber-100 font-bold cursor-pointer">
              Go Online
            </button>
          </div>
        )}

        <div className="max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between min-h-16 py-2 gap-1.5 sm:gap-4">
            {/* Logo Brand */}
            <a
              href="#explore" aria-label="TaraSibale home"
              onClick={() => setActiveTab("explore")}
              className="flex min-w-0 items-center gap-1.5 sm:gap-2.5 cursor-pointer group">
              <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-slate-800 p-0.5 shadow-sm dark:shadow-[0_0_15px_rgba(46,196,182,0.4)] ring-2 ring-teal-500/40 group-hover:scale-105 transition-transform shrink-0 flex items-center justify-center overflow-hidden">
                <img
                  src="/tarasibale-logo.jpg"
                  alt="TaraSibale Logo"
                  className="w-full h-full object-contain rounded-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="min-w-0 leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="truncate font-extrabold text-sm sm:text-xl tracking-tight text-slate-900 dark:bg-gradient-to-r dark:from-teal-300 dark:via-cyan-300 dark:to-blue-300 dark:bg-clip-text dark:text-transparent">
                    TaraSibale
                  </span>
                  <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300 border border-teal-200 dark:border-teal-500/30 font-bold uppercase tracking-wider">
                    Romblon
                  </span>
                </div>
                <p className="hidden sm:block text-xs text-slate-600 dark:text-slate-400 font-medium tracking-wide">
                  Sibale Island Tourism
                </p>
              </div>
            </a>

            {/* Desktop Search Bar */}
            <div className="hidden md:flex flex-1 min-w-0 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-teal-400/80" />
              <input
                type="text"
                placeholder="Search beaches, watchtowers, homestays, ferries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-4 py-1.5 text-sm rounded-full border transition-all ${
                  isDarkMode
                    ? "bg-white/5 border-white/10 text-slate-200 placeholder:text-slate-400 focus:border-teal-400/80 focus:bg-white/10 focus:outline-none"
                    : "bg-slate-100 border-slate-300 text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:bg-white focus:outline-none"
                }`}
              />
            </div>

            {/* Controls & User Credentials on the Right Side */}
            <div
              className="flex items-center gap-1 sm:gap-2.5 relative ml-auto shrink-0"
             >
              {/* Mobile Search Toggle */}
              <button
                onClick={() => setShowMobileSearch(!showMobileSearch)}
                title="Search"
                className={`md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-full border transition-all cursor-pointer ${
                  isDarkMode
                    ? "border-white/15 bg-white/5 text-slate-300 hover:bg-white/15"
                    : "border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}>
                <Search className="w-4 h-4" />
              </button>

              {/* Island Notifications Bell (General & Personal) */}
              <HeaderNotifications
                notificationTriggerId={notificationTriggerId}
                notificationPanelId={notificationPanelId}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                currentUser={currentUser}
                isDarkMode={isDarkMode}
                onOpenAuth={onOpenAuth}
                notifications={notifications}
                setNotifications={setNotifications}
              />

              {/* User Profile or Log In Button */}
              <HeaderAccountControls
                profilePanelId={profilePanelId}
                profileTriggerId={profileTriggerId}
                isDarkMode={isDarkMode}
                currentUser={currentUser}
                setIsOffline={setIsOffline}
                isOffline={isOffline}
                themePreference={themePreference}
                setThemePreference={setThemePreference}
                setActiveTab={setActiveTab}
                unreadMessagesCount={unreadMessagesCount}
                onLogout={onLogout}
                onOpenAuth={onOpenAuth}
              />


            </div>
          </div>

          {/* Mobile Search Expandable Input */}
          <SurfacePresence>{showMobileSearch && (
            <AnimatedSurface className="md:hidden pb-3 pt-1">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-teal-400/80" />
                <input
                  type="text"
                  placeholder="Search beaches, watchtowers, homestays, ferries..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl border ${
                    isDarkMode
                      ? "bg-white/10 border-white/15 text-white placeholder:text-slate-400"
                      : "bg-slate-100 border-slate-300 text-slate-900 placeholder:text-slate-500"
                  }`}
                />
              </div>
            </AnimatedSurface>
          )}</SurfacePresence>

          {/* Desktop Navigation Tabs - Sleek Rounded Pills with Active Glow */}
          <HeaderNavigation activeTab={activeTab} setActiveTab={setActiveTab} isDarkMode={isDarkMode} unreadMessagesCount={unreadMessagesCount} toolsTriggerId={toolsTriggerId} toolsPanelId={toolsPanelId} />
        </div>
      </header>
    </>
  );
};
