import type { Dispatch, SetStateAction } from "react";
import type { ThemePreference } from "../../theme";
import type { UserProfile } from "../../types";

export interface HeaderAccountControlsProps {
  profilePanelId: string; profileTriggerId: string; isDarkMode: boolean; currentUser: UserProfile | null;
  setIsOffline: (value: boolean) => void; isOffline: boolean; themePreference: ThemePreference; setThemePreference: (value: ThemePreference) => void;
  setActiveTab: (tab: string) => void; unreadMessagesCount: number; onLogout: () => void; onOpenAuth: (mode?: "login" | "signup") => void;
}

export interface HeaderProfileMenuProps extends Omit<HeaderAccountControlsProps, "onOpenAuth"> {
  currentUser: UserProfile; userMenuOpen: boolean; setUserMenuOpen: Dispatch<SetStateAction<boolean>>;
}
