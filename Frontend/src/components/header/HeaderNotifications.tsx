import React, { useState } from "react";
import { Bell } from "lucide-react";
import { NotificationCenter } from "../NotificationCenter";
import type { AppNotification, UserProfile } from "../../types";

interface HeaderNotificationsProps {
  notificationTriggerId: string; notificationPanelId: string; activeTab: string; setActiveTab: (tab: string) => void;
  currentUser: UserProfile | null; isDarkMode: boolean; onOpenAuth: (mode?: "login" | "signup") => void;
  notifications?: AppNotification[]; setNotifications?: React.Dispatch<React.SetStateAction<AppNotification[]>>;
}

export function HeaderNotifications({ notificationTriggerId, notificationPanelId, activeTab, setActiveTab, currentUser, isDarkMode, onOpenAuth, notifications, setNotifications }: HeaderNotificationsProps): React.JSX.Element {
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [localNotifications, setLocalNotifications] = useState<
    AppNotification[]
  >([]);
  const activeNotifications = notifications || localNotifications;
  const handleSetNotifications = setNotifications || setLocalNotifications;
  const totalUnreadNotifications = activeNotifications.filter(
    (n) => !n.read,
  ).length;
  return (<div className="relative">
    <button
      type="button"
      id={notificationTriggerId} aria-controls={notificationPanelId}
      onClick={() =>
        setShowNotificationCenter((open) => !open)
      }
      title={`Island Notifications (${totalUnreadNotifications} unread)`}
      aria-label="Island Notifications"
      aria-expanded={showNotificationCenter}
      className={`relative min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-full border transition-all cursor-pointer ${showNotificationCenter
          ? "bg-teal-500/20 border-teal-500 text-teal-300 ring-2 ring-teal-400/50 shadow-[0_0_15px_rgba(46,196,182,0.3)]"
          : isDarkMode
            ? "border-white/15 bg-white/5 hover:bg-white/15 text-teal-300"
            : "border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-700"
        }`}>
      <Bell className="w-4 h-4 text-slate-700 dark:text-teal-400" />
      {totalUnreadNotifications > 0 && (
        <>
          <span className="absolute top-2 right-2 w-2 h-2 bg-teal-500 rounded-full animate-ping" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-teal-500 rounded-full" />
          <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-black bg-teal-500 text-slate-950 shadow-sm leading-none border border-slate-900/10 dark:border-slate-950">
            {totalUnreadNotifications}
          </span>
        </>
      )}
    </button>

    {/* Anchored Dropdown Popover */}
    <NotificationCenter
      id={notificationPanelId} triggerId={notificationTriggerId} onOpenChange={setShowNotificationCenter}
      isOpen={showNotificationCenter}
      onClose={() => setShowNotificationCenter(false)}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      currentUser={currentUser}
      isDarkMode={isDarkMode}
      onOpenAuth={onOpenAuth}
      notifications={activeNotifications}
      setNotifications={handleSetNotifications}
    />
  </div>);
}
