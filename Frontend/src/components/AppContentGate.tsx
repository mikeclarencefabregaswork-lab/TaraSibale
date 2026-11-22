import React from "react";
import { PageSkeleton } from "./Skeletons";

interface AppContentGateProps {
  activeTab: string;
  stateReady: boolean;
  isLoadingContent: boolean;
  apiError: string | null;
  attractionCount: number;
  accommodationCount: number;
  children: React.ReactNode;
}

export function AppContentGate({ activeTab, stateReady, isLoadingContent, apiError, attractionCount, accommodationCount, children }: AppContentGateProps): React.JSX.Element {
  const isAccountPage = ["auth", "login", "signup"].includes(activeTab);
  if (!isAccountPage && !apiError && (!stateReady || (isLoadingContent && !attractionCount && !accommodationCount))) {
    return <PageSkeleton tab={activeTab} />;
  }
  if (!isAccountPage && !stateReady && apiError) {
    return (
      <div role="status" className="p-8 rounded-3xl bg-white dark:bg-slate-900 space-y-4">
        <p>Your account content could not be loaded.</p>
        <button onClick={() => window.location.reload()} className="rounded-xl px-4 py-2 bg-teal-500 text-slate-950 font-bold">Retry loading page</button>
      </div>
    );
  }
  return <div className="page-ready">{children}</div>;
}
