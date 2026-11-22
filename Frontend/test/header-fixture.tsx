import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Header } from "../src/components/Header";
import type { ThemePreference } from "../src/theme";
import type { UserProfile } from "../src/types";
import "../src/index.css";

const user: UserProfile = { id: "traveler", name: "Island Traveler", shortName: "Traveler", initials: "IT", email: "traveler@example.test", role: "traveler", badge: "Explorer", isVerified: true };

export function HeaderFixture() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(user);
  const [activeTab, setActiveTab] = useState("map");
  const [isOffline, setIsOffline] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [themePreference, setThemePreference] = useState<ThemePreference>("system");
  const [action, setAction] = useState("");
  return <>
    <Header activeTab={activeTab} setActiveTab={setActiveTab} isDarkMode={themePreference === "dark"}
      themePreference={themePreference} setThemePreference={setThemePreference} isOffline={isOffline}
      setIsOffline={setIsOffline} searchQuery={searchQuery} setSearchQuery={setSearchQuery}
      unreadMessagesCount={2} currentUser={currentUser} onOpenAuth={mode => setAction(`auth:${mode}`)}
      onLogout={() => { setAction("logout"); setCurrentUser(null); }} />
    <button onClick={() => setCurrentUser(null)}>Switch to guest</button>
    <output hidden id="header-tab">{activeTab}</output>
    <output hidden id="header-search">{searchQuery}</output>
    <output hidden id="header-action">{action}</output>
  </>;
}

createRoot(document.getElementById("root")!).render(<HeaderFixture />);
