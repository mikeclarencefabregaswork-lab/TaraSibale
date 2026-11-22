import React, { useLayoutEffect, useRef, useState } from "react";
import { BookOpen, Calendar, ChevronDown, Compass, FileText, Home, Map, MoreHorizontal, Palmtree, ShieldAlert, ShieldCheck, Star, Users } from "lucide-react";
import { Popover } from "../Popover";

interface HeaderNavigationProps {
  activeTab: string; setActiveTab: (tab: string) => void; isDarkMode: boolean; unreadMessagesCount: number; toolsTriggerId: string; toolsPanelId: string;
}

export function HeaderNavigation({ activeTab, setActiveTab, isDarkMode, unreadMessagesCount, toolsTriggerId, toolsPanelId }: HeaderNavigationProps): React.JSX.Element {
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const navigationRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const indicatorPositioned = useRef(false);
  useLayoutEffect(() => {
    const navigation = navigationRef.current;
    const indicator = indicatorRef.current;
    if (!navigation || !indicator) return;

    const positionIndicator = () => {
      const selected = navigation.querySelector<HTMLElement>('[data-nav-active="true"]');
      if (!selected || selected.getBoundingClientRect().width === 0) {
        indicator.style.opacity = "0";
        return;
      }
      const container = navigation.getBoundingClientRect();
      const target = selected.getBoundingClientRect();
      indicator.style.transition = indicatorPositioned.current
        ? "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), width 280ms ease-out, height 280ms ease-out"
        : "none";
      indicator.style.transform = `translate(${target.left - container.left}px, ${target.top - container.top}px)`;
      indicator.style.width = `${target.width}px`;
      indicator.style.height = `${target.height}px`;
      indicator.style.opacity = "1";
      indicatorPositioned.current = true;
    };

    positionIndicator();
    const observer = new ResizeObserver(positionIndicator);
    observer.observe(navigation);
    navigation.querySelectorAll("button").forEach(button => observer.observe(button));
    return () => observer.disconnect();
  }, [activeTab]);
  const desktopNavItems = [
    { id: "explore", label: "Explore", icon: Compass },
    { id: "itinerary", label: "Itinerary", icon: Calendar },
    { id: "map", label: "Map", icon: Map },
    { id: "stay", label: "Stays", icon: Home },
    { id: "guide", label: "Culture", icon: BookOpen },
    { id: "group", label: "Chat", icon: Users, badge: unreadMessagesCount },
  ];
  const desktopMoreItems = [
    {
      id: "travel",
      label: "Ferry & Travel Info",
      desc: "Boat timetables, ports & local routes",
      icon: ShieldAlert,
      color:
        "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
    },
    {
      id: "documents",
      label: "Offline Vault & Sync",
      desc: "Travel passes & offline itinerary documents",
      icon: FileText,
      color:
        "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
    },
    {
      id: "social",
      label: "Community Feed",
      desc: "Real photos, stories & traveler updates",
      icon: Palmtree,
      color:
        "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
    },
    {
      id: "reviews",
      label: "Reviews & Ratings",
      desc: "Traveler feedback on beaches & kubos",
      icon: Star,
      color:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    },
    {
      id: "admin",
      label: "Admin Portal & Registry",
      desc: "Curate landmarks, accommodations & hosts",
      icon: ShieldCheck,
      color:
        "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
    },
  ];
  const isMoreActive = desktopMoreItems.some((item) => item.id === activeTab);
  return (<nav aria-label="Primary" className="hidden md:flex items-center justify-center py-2 border-t border-slate-200/80 dark:border-white/10 relative select-none">
    <div ref={navigationRef} className="relative isolate flex items-center justify-center gap-1.5 lg:gap-2 flex-wrap">
      <span ref={indicatorRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 rounded-full border border-teal-400 bg-teal-500 shadow-[0_0_15px_rgba(46,196,182,0.4)] ring-1 ring-teal-400/50 opacity-0" />
      {desktopNavItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            aria-current={isActive ? "page" : undefined}
            data-nav-active={isActive}
            onClick={() => {
              setActiveTab(item.id);
              setMoreDropdownOpen(false);
            }}
            className={`relative z-10 flex items-center justify-center gap-2 px-4 py-1.5 rounded-full text-xs lg:text-sm font-bold transition-all duration-200 whitespace-nowrap cursor-pointer shrink-0 border ${isActive
                ? "text-slate-950 border-transparent font-black"
                : isDarkMode
                  ? "border-transparent text-slate-300 hover:bg-white/10 hover:text-white"
                  : "border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-950"
              }`}>
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
            {item.badge && item.badge > 0 ? (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none ${isActive
                    ? "bg-slate-950 text-teal-300"
                    : "bg-amber-500 text-white shadow-sm"
                  }`}>
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}

      {/* More Dropdown Pill */}
      <div className="relative z-10">
        <button
          id={toolsTriggerId}
          data-nav-active={isMoreActive}
          onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
          aria-expanded={moreDropdownOpen}
          aria-controls={toolsPanelId}
          className={`flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full text-xs lg:text-sm font-bold transition-all duration-200 whitespace-nowrap cursor-pointer shrink-0 border select-none ${isMoreActive
              ? "text-slate-950 border-transparent font-black"
              : moreDropdownOpen
                ? isDarkMode
                  ? "bg-white/15 text-white border-white/20"
                  : "bg-slate-200 text-slate-950 border-slate-300"
                : isDarkMode
                  ? "border-transparent text-slate-300 hover:bg-white/10 hover:text-white"
                  : "border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            }`}
          title="More features and island tools">
          <MoreHorizontal className="w-4 h-4 shrink-0" />
          <span>More</span>
          {isMoreActive && (
            <span className="w-1.5 h-1.5 rounded-full bg-slate-950 shrink-0" />
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${moreDropdownOpen ? "rotate-180" : ""}`}
          />
        </button>

        {/* Dropdown Menu */}
        <Popover
          id={toolsPanelId} triggerId={toolsTriggerId} open={moreDropdownOpen} onOpenChange={setMoreDropdownOpen}
          className={`w-72 rounded-2xl border p-2 animate-fade-in shadow-2xl backdrop-blur-2xl ${isDarkMode
              ? "bg-[#0b2d40]/98 border-slate-700/80 text-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
              : "bg-white/98 border-slate-200 text-slate-900 shadow-xl"
            }`}>
          <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            More Island Tools
          </div>
          <div className="space-y-1">
            {desktopMoreItems.map((item) => {
              const Icon = item.icon;
              const isItemSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMoreDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer select-none ${isItemSelected
                      ? "bg-teal-500/20 border-teal-500/50 text-teal-950 dark:text-teal-200 font-bold shadow-sm"
                      : isDarkMode
                        ? "border-transparent hover:bg-white/10 text-slate-200"
                        : "border-transparent hover:bg-slate-100 text-slate-800"
                    }`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`p-2 rounded-lg border shrink-0 ${item.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  {isItemSelected && (
                    <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>
        </Popover>
      </div>
    </div>
  </nav>);
}
