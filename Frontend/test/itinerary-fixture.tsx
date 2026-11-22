import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { ItineraryPlanner } from "../src/components/ItineraryPlanner";
import { UserStateContext, emptyUserState } from "../src/userState";
import type { Attraction, FerryRoute } from "../src/types";
import "../src/index.css";

const attractions: Attraction[] = ["Beach", "Watchtower", "Summit"].map((name, index) => ({
  id: `place-${index}`, name, category: "beach", image: "", description: "Island visit", rating: 4,
  reviewCount: 0, locationName: "Sibale", lat: 12.9, lng: 121.7, highlights: [], entryFee: "Free", bestTime: "Morning", isPopular: true,
}));
const arrival: FerryRoute = { id: "ferry-1", origin: "Pinamalayan", destination: "Concepcion", boatName: "Arrival boat", departureTime: "08:30 AM", arrivalTime: "10:15 AM", fare: "₱200", frequency: "Daily", status: "CANCELLED_SEA", notes: "", advisoryReason: "Rough seas" };
const ferries: FerryRoute[] = [arrival,
  { ...arrival, id: "ferry-2", origin: "Concepcion", destination: "Pinamalayan", boatName: "Return boat", departureTime: "04:00 PM", arrivalTime: "05:45 PM", status: "SCHEDULED" },
  { ...arrival, id: "backup", boatName: "Backup boat", status: "ON_TIME" },
];

export function ItineraryFixture() {
  const [state, setState] = useState(emptyUserState);
  const [swapped, setSwapped] = useState("");
  return <UserStateContext.Provider value={{ state, setState, signedIn: false }}>
    <ItineraryPlanner attractions={attractions} ferryRoutes={ferries} accommodations={[]} isDarkMode={false}
      onSwapFerry={(day, item, ferry) => setSwapped(JSON.stringify({ day, item, ferryId: ferry.id }))} />
    <output hidden id="fixture-itinerary">{JSON.stringify(state.itinerary)}</output>
    <output hidden id="fixture-swap">{swapped}</output>
  </UserStateContext.Provider>;
}

createRoot(document.getElementById("root")!).render(<ItineraryFixture />);
