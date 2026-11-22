import type { Dispatch, SetStateAction } from "react";
import type { HikingTrail, TrailWaypoint } from "../../types";

/** Controlled views: map state and Leaflet effects stay in TrailsMap. */
export interface TrailDossierProps {
  selectedTrail: HikingTrail;
  isDarkMode: boolean;
  simulationProgress: number;
  simulatedDistance: string;
  simulatedAltitude: number;
  isSimulatingTrek: boolean;
  setIsSimulatingTrek: Dispatch<SetStateAction<boolean>>;
  setSimulationProgress: Dispatch<SetStateAction<number>>;
  selectedWaypoint: TrailWaypoint | null;
  handleSelectWaypoint: (waypoint: TrailWaypoint) => void;
  handleExportTrailGPX: (trail: HikingTrail) => void;
}

export interface MobileTrailDossierProps extends TrailDossierProps {
  isMobileSheetExpanded: boolean;
  setIsMobileSheetExpanded: Dispatch<SetStateAction<boolean>>;
}
