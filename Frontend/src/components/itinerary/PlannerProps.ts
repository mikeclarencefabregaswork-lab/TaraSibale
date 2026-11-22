import type { Dispatch, SetStateAction, DragEvent } from "react";
import type { FerryRoute, ItineraryDay } from "../../types";

export interface ItineraryCardContext {
  day: ItineraryDay;
  isDarkMode: boolean;
  draggedItem: { dayNumber: number; itemId: string } | null;
  dragOverTarget: { dayNumber: number; index: number } | null;
  handleDragStart: (event: DragEvent, dayNumber: number, itemId: string) => void;
  handleDragOver: (event: DragEvent, dayNumber: number, index: number) => void;
  handleDragLeave: () => void;
  handleDrop: (event: DragEvent, dayNumber: number, index: number) => void;
  handleDeleteItem: (dayNumber: number, itemId: string) => void;
  ferryRoutes: FerryRoute[];
  onSwapFerry?: (dayNumber: number, itemId: string, ferry: FerryRoute) => void;
}

export interface CustomActivityFormProps {
  day: ItineraryDay;
  isDarkMode: boolean;
  newActivityTitle: string;
  setNewActivityTitle: Dispatch<SetStateAction<string>>;
  newActivityTime: string;
  setNewActivityTime: Dispatch<SetStateAction<string>>;
  newActivityLocation: string;
  setNewActivityLocation: Dispatch<SetStateAction<string>>;
  newActivityNotes: string;
  setNewActivityNotes: Dispatch<SetStateAction<string>>;
  setAddingToDay: Dispatch<SetStateAction<number | null>>;
  handleAddCustomActivity: (dayNumber: number) => void;
}
