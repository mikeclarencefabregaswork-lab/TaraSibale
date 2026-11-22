import type { Attraction, FerryRoute, ItineraryDay, ItineraryItem } from "./types";

interface GenerateOptions {
  numDays: number;
  chosenAttractions: Attraction[];
  arrivalFerry?: FerryRoute;
  departureFerry?: FerryRoute;
  itineraryId: string;
}

function ferryTimeMinutes(time: string | undefined): number | undefined {
  const match = time?.trim().match(/^(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)$/i);
  if (!match) return undefined;
  return (Number(match[1]) % 12) * 60 + Number(match[2]) + (match[3].toUpperCase() === "PM" ? 720 : 0);
}

function clockTime(minutes: number): string {
  const hour = Math.floor(minutes / 60);
  return `${String(hour % 12 || 12).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

interface GenerationContext extends GenerateOptions { attractionPool: Attraction[]; dayTripVisitFits: boolean; }

function validateDayTrip(arrivalFerry: FerryRoute | undefined, departureFerry: FerryRoute | undefined): boolean {

    const inboundDeparture = ferryTimeMinutes(arrivalFerry?.departureTime);
    const inboundArrival = ferryTimeMinutes(arrivalFerry?.arrivalTime);
    const outboundDeparture = ferryTimeMinutes(departureFerry?.departureTime);
    const outboundArrival = ferryTimeMinutes(departureFerry?.arrivalTime);
    if (
      inboundDeparture === undefined || inboundArrival === undefined ||
      outboundDeparture === undefined || outboundArrival === undefined ||
      inboundArrival <= inboundDeparture || outboundArrival <= outboundDeparture ||
      outboundDeparture - inboundArrival < 30
    ) {
      throw new Error("Choose valid same-day ferries with a return at least 30 minutes after island arrival, or select a multi-day trip. Check the ferry times with the operator.");
    }
    return inboundArrival + 120 + 30 <= outboundDeparture;
  
}

function createAttractionItem(attraction: Attraction, itineraryId: string, time: string, suffix = ""): ItineraryItem {
  return {
    id: `item-att-${attraction.id}-${itineraryId}${suffix}`, title: attraction.name, category: attraction.category, time, duration: "2 hours",
    location: attraction.locationName, notes: attraction.description, image: attraction.image, attractionId: attraction.id, cost: attraction.entryFee, badge: attraction.category.toUpperCase(),
  };
}

const FERRY_ITEM_DETAILS = {
  arrival: { prefix: "arr", suffix: "1", verb: "Arrive", time: "08:30 AM", duration: "1 hr 45 min crossing", notes: "Boarding at port terminal. Keep ticket and ID ready.", badge: "Sea Crossing" },
  departure: { prefix: "dep", suffix: "5", verb: "Depart", time: "11:00 AM", duration: "Sea voyage home", notes: "Arrive at Concepcion Port 30 minutes before departure.", badge: "Departure" },
};

function createFerryItem(ferry: FerryRoute, itineraryId: string, kind: keyof typeof FERRY_ITEM_DETAILS): ItineraryItem {
  const details = FERRY_ITEM_DETAILS[kind];
  return {
    id: `item-${details.prefix}-${itineraryId}-${details.suffix}`, title: `${details.verb} via ${ferry.boatName}`, category: "ferry",
    time: ferry.departureTime || details.time, duration: details.duration, location: ferry.origin + " ➔ " + ferry.destination,
    notes: ferry.notes || details.notes, isFerry: true, ferryId: ferry.id, badge: details.badge, cost: ferry.fare,
  };
}

function buildArrivalDay({ numDays, arrivalFerry, itineraryId, attractionPool, dayTripVisitFits }: GenerationContext): ItineraryItem[] {
  const dayItems: ItineraryItem[] = [];

      // Day 1: Arrival & Orientation
      if (arrivalFerry) {
        dayItems.push(createFerryItem(arrivalFerry, itineraryId, "arrival"));
      }

      if (numDays > 1) {
        dayItems.push({
          id: `item-checkin-${itineraryId}-2`,
          title: "Port Registration & Homestay Check-In",
          category: "stay",
          time: "11:00 AM",
          duration: "1 hour",
          location: "Poblacion Port Tourism Desk & Accommodations",
          notes:
            "Pay municipal ecological fee (₱50), arrange habal-habal or tricycle guide.",
          badge: "Check-In",
          cost: "₱50 eco-fee",
        });
      }

      // Day trips need a full visit plus the return ferry boarding buffer.
      if (attractionPool.length > 0 && (numDays > 1 || dayTripVisitFits)) {
        const item1 = attractionPool.shift()!;
        dayItems.push(createAttractionItem(item1, itineraryId, numDays === 1 ? arrivalFerry!.arrivalTime : "02:00 PM"));
      }

      if (numDays > 1) {
        // Sunset activity or town walk
        dayItems.push({
          id: `item-sunset-${itineraryId}-3`,
          title: "Sunset at Poblacion Baywalk & Fresh Seafood Dinner",
          category: "culture",
          time: "05:30 PM",
          duration: "1.5 hours",
          location: "Brgy. Poblacion Bayfront",
          notes:
            "Try fresh grilled tuna, lato (sea grapes), and local Asi delicacies.",
          badge: "Relaxation",
        });
      }
    
  return dayItems;
}

function createCheckoutItem(itineraryId: string, checkoutMinutes: number, marketFits: boolean): ItineraryItem {
  const details = marketFits ? {
    title: "Local Market Souvenirs & Homestay Check-Out",
    duration: "1 hour",
    location: "Public Market & Town Plaza",
    notes: "Buy dried fish (tuyo), woven pandan mats, and pack travel bags.",
    badge: "Shopping",
  } : {
    title: "Homestay Check-Out & Port Boarding",
    duration: "30 minutes",
    location: "Homestay & Concepcion Port",
    notes: "Check out and reach the port at least 30 minutes before departure.",
    badge: "Check-Out",
  };
  return { id: `item-souvenir-${itineraryId}-4`, category: "culture", time: clockTime(checkoutMinutes), ...details };
}

function buildDepartureDay({ departureFerry, itineraryId, attractionPool }: GenerationContext): ItineraryItem[] {
  const dayItems: ItineraryItem[] = [];

      // Keep sightseeing and checkout ahead of the return ferry boarding window.
      const departureMinutes = ferryTimeMinutes(departureFerry?.departureTime) ?? 660;
      const marketFits = departureMinutes >= 630; // 09:00 + one hour + boarding.
      if (departureMinutes < 60) {
        throw new Error("Choose a later return ferry to allow 30 minutes for checkout and 30 minutes for boarding on the final day.");
      }
      const checkoutMinutes = marketFits ? 540 : departureMinutes - 60;
      if (attractionPool.length > 0 && 390 + 120 <= checkoutMinutes) {
        const morningAttraction = attractionPool.shift()!;
        dayItems.push(createAttractionItem(morningAttraction, itineraryId, "06:30 AM"));
      }

      dayItems.push(createCheckoutItem(itineraryId, checkoutMinutes, marketFits));
    
  return dayItems;
}

function buildExplorationDay({ itineraryId, attractionPool }: GenerationContext, dayIdx: number): ItineraryItem[] {
  const dayItems: ItineraryItem[] = [];

      // Middle Day (Day 2 or Day 3): Full exploration day
      let slotCounter = 0;
      const slots = ["08:00 AM", "11:00 AM", "02:30 PM", "05:00 PM"];

      while (attractionPool.length > 0 && slotCounter < slots.length) {
        const att = attractionPool.shift()!;
        dayItems.push(createAttractionItem(att, itineraryId, slots[slotCounter], `-${slotCounter}`));
        slotCounter++;
      }

      // If day has fewer than 2 items, add cultural immersive experiences
      if (dayItems.length < 2) {
        dayItems.push({
          id: `item-eco-${itineraryId}-${dayIdx}`,
          title: "Coastal Snorkeling & Coral Garden Discovery",
          category: "beach",
          time: "09:30 AM",
          duration: "2.5 hours",
          location: "East Coast Marine Reserve",
          notes:
            "Rent snorkeling gear from local guide and explore vibrant reef arches.",
          badge: "Snorkeling",
          cost: "₱150 gear rental",
        });
        dayItems.push({
          id: `item-asi-${itineraryId}-${dayIdx}-2`,
          title: "Asi Heritage Walk & Coconut Sugar Making Demo",
          category: "culture",
          time: "03:00 PM",
          duration: "1.5 hours",
          location: "Brgy. Masadya & San Pedro",
          notes:
            "Meet elderly elders sharing indigenous Bantoanon/Asi folklore and crafts.",
          badge: "Culture",
        });
      }
    
  return dayItems;
}

function itineraryDayTitle(day: number, numDays: number): string {
  if (numDays === 1) return "Day 1: Island Day Trip & Farewell Voyage";
  if (day === 1) return "Day 1: Island Arrival & Warm Welcome";
  if (day === numDays) return `Day ${day}: Morning Splendor & Farewell Voyage`;
  return `Day ${day}: Deep Coast & Highland Exploration`;
}

export function generateItinerary(options: GenerateOptions): ItineraryDay[] {
  const { numDays, arrivalFerry, departureFerry, itineraryId } = options;
  const context: GenerationContext = { ...options, attractionPool: [...options.chosenAttractions], dayTripVisitFits: numDays === 1 ? validateDayTrip(arrivalFerry, departureFerry) : false };
  const days: ItineraryDay[] = [];
  for (let day = 1; day <= numDays; day++) {
    let items: ItineraryItem[];
    if (day === 1) items = buildArrivalDay(context);
    else if (day === numDays) items = buildDepartureDay(context);
    else items = buildExplorationDay(context, day);
    if (day === numDays && departureFerry) items.push(createFerryItem(departureFerry, itineraryId, "departure"));
    days.push({ dayNumber: day, title: itineraryDayTitle(day, numDays), items });
  }
  return days;
}


export function moveItineraryItem(prevDays: ItineraryDay[], sourceDayNum: number, itemId: string, targetDayNumber: number, targetIndex: number): ItineraryDay[] {
  // Find source item
  const sourceDay = prevDays.find((d) => d.dayNumber === sourceDayNum);
  if (!sourceDay) return prevDays;

  const itemToMove = sourceDay.items.find((i) => i.id === itemId);
  if (!itemToMove) return prevDays;

  return prevDays.map((day) => {
    if (
      day.dayNumber === sourceDayNum &&
      sourceDayNum === targetDayNumber
    ) {
      // Reordering within the exact same day
      const sourceIndex = day.items.findIndex((item) => item.id === itemId);
      const filtered = day.items.filter((i) => i.id !== itemId);
      const insertionIndex = targetIndex - (sourceIndex < targetIndex ? 1 : 0);
      const adjustedIndex = Math.min(
        Math.max(0, insertionIndex),
        filtered.length,
      );
      filtered.splice(adjustedIndex, 0, itemToMove);
      return { ...day, items: filtered };
    } else if (day.dayNumber === sourceDayNum) {
      // Remove from source day
      return { ...day, items: day.items.filter((i) => i.id !== itemId) };
    } else if (day.dayNumber === targetDayNumber) {
      // Insert into target day
      const copy = [...day.items];
      const adjustedIndex = Math.min(Math.max(0, targetIndex), copy.length);
      copy.splice(adjustedIndex, 0, itemToMove);
      return { ...day, items: copy };
    }
    return day;
  });
}

export function findAlternativeFerry(ferryRoutes: FerryRoute[], ferry: FerryRoute): FerryRoute | undefined {
  return ferryRoutes.find((route) =>
    route.id !== ferry.id &&
    route.origin === ferry.origin &&
    route.destination === ferry.destination &&
    (route.status === "ON_TIME" || route.status === "SCHEDULED"),
  );
}
