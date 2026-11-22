import { MobileTrailDossier } from "./map/MobileTrailDossier";
import { DesktopTrailDossier } from "./map/DesktopTrailDossier";
import { MapDistanceCalculator } from "./map/MapDistanceCalculator";

import { CloseButton } from "./CloseButton";
import { GoogleSatelliteViewer } from "./GoogleSatelliteViewer";
import { AnimatedSurface, SurfacePresence } from "./SurfacePresence";
import { PORTFOLIO_MODE } from "../portfolio";
const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );
import L from "leaflet";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Crosshair,
  Download,
  Eye,
  EyeOff,
  Footprints,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  Search,
  Sparkles,
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Accommodation,
  Attraction,
  HikingTrail,
  TrailWaypoint,
} from "../types";

interface InteractiveMapProps {
  attractions: Attraction[];
  hikingTrails: HikingTrail[];
  accommodations: Accommodation[];
  isDarkMode: boolean;
  onSelectAttraction: (item: Attraction) => void;
  onSelectAccommodation: (item: Accommodation) => void;
  isOffline: boolean;
}

// Center coordinates for Maestro de Campo (Sibale Island, Concepcion, Romblon)
const SIBALE_CENTER: [number, number] = [12.9242, 121.7088];
const DEFAULT_ZOOM = 13.5;

export type TileStyleKey = "satellite" | "topo" | "terrain" | "street";

export interface TileStyleConfig {
  id: TileStyleKey;
  name: string;
  tagline: string;
  badge: string;
  icon: string;
  description: string;
  url: string;
  attribution: string;
  maxZoom: number;
  subdomains?: string[];
  bestFor: string;
  features: string[];
}

// Tile Layers Configuration for Satellite, Topographical, Terrain, and Standard Street
const MAP_STYLES: Record<TileStyleKey, TileStyleConfig> = {
  satellite: {
    id: "satellite",
    name: "Satellite View",
    tagline: "High-Res Aerial Imagery",
    badge: "Aerial",
    icon: "🛰️",
    description:
      "High-resolution true-color satellite imagery showing reef barriers, beaches, forest canopy, and coastal shelf.",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution:
      "Tiles &copy; Esri &mdash; Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP",
    maxZoom: 18,
    bestFor: "Coral reefs, coastal coves, vegetation density & beach sandbars",
    features: [
      "High-res aerial photography",
      "Reef barrier clarity",
      "Shoreline shelf",
    ],
  },
  topo: {
    id: "topo",
    name: "Topographical Map",
    tagline: "Contours & Peak Elevations",
    badge: "Elevation",
    icon: "⛰️",
    description:
      "Topographic contour lines, elevation gradients, high ridges, and peak summits for backcountry hiking navigation.",
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution:
      "Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap (CC-BY-SA)",
    maxZoom: 17,
    subdomains: ["a", "b", "c"],
    bestFor: "Ridge navigation, steep slope assessment & elevation profiles",
    features: [
      "Elevation contour intervals",
      "Summit peak heights",
      "Mountain saddles & ridges",
    ],
  },
  terrain: {
    id: "terrain",
    name: "Shaded Relief Terrain",
    tagline: "Physiographic 3D Relief",
    badge: "3D Relief",
    icon: "🏞️",
    description:
      "Physiographic hillshaded terrain combining contour topography, valley depressions, water drainage, and natural landmarks.",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    attribution:
      "Tiles &copy; Esri &mdash; DeLorme, NAVTEQ, TomTom, USGS, NPS, NRCAN",
    maxZoom: 18,
    bestFor:
      "Terrain orientation, ravines, drainage gullies & landmark spotting",
    features: [
      "3D hillshade illumination",
      "Valley depth gradients",
      "Natural landforms",
    ],
  },
  street: {
    id: "street",
    name: "Standard Street & Coast",
    tagline: "Roads & Coastal Settlements",
    badge: "Streets",
    icon: "🗺️",
    description:
      "Clean high-contrast vector cartography with municipal roads, 9 barangay centers, ports, and points of interest.",
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
    maxZoom: 19,
    subdomains: ["a", "b", "c", "d"],
    bestFor:
      "Barangay town navigation, road trips, jetty arrivals & homestay finding",
    features: [
      "Barangay town centers",
      "Port jetty pier access",
      "High-contrast road labels",
    ],
  },
};

export const InteractiveMap: React.FC<InteractiveMapProps> = (props) => {
  const [viewer, setViewer] = useState<"google" | "interactive">("google");
  const [hasOpenedInteractive, setHasOpenedInteractive] = useState(false);

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Map viewer" className="flex flex-wrap gap-2">
        {([
          ["google", "Google Satellite"],
          ["interactive", "Trails & Places"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={viewer === value}
            onClick={() => {
              if (value === "interactive") setHasOpenedInteractive(true);
              setViewer(value);
            }}
            className={`min-h-11 rounded-xl border px-4 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 ${
              viewer === value
                ? "border-teal-500 bg-teal-500 text-slate-950"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            }`}>
            {label}
          </button>
        ))}
      </div>
      <div hidden={viewer !== "google"}>
        <GoogleSatelliteViewer isOffline={props.isOffline} />
      </div>
      {/* Mount on first use, then keep searches, selections and map position. */}
      <div hidden={viewer !== "interactive"}>
        {hasOpenedInteractive && <TrailsMap {...props} isVisible={viewer === "interactive"} />}
      </div>
    </div>
  );
};

const TrailsMap: React.FC<InteractiveMapProps & { isVisible: boolean }> = ({
  attractions,
  hikingTrails,
  accommodations,
  isDarkMode,
  onSelectAttraction,
  onSelectAccommodation,
  isOffline,
  isVisible,
}) => {
  // Map Container & Instance Refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const pinMarkersRef = useRef(new Map<string, L.Marker>());
  const trailsLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const simulationMarkerRef = useRef<L.Marker | null>(null);
  const layerControlRef = useRef<HTMLDivElement>(null);
  const layerControlToggleRef = useRef<HTMLButtonElement>(null);
  const floatingLayerControlToggleRef = useRef<HTMLButtonElement>(null);

  // Map Tile Style State
  const [activeTileStyle, setActiveTileStyle] =
    useState<TileStyleKey>("satellite");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isLayerControlOpen, setIsLayerControlOpen] = useState<boolean>(false);

  // Layer Toggles
  const [showTrailsLayer, setShowTrailsLayer] = useState<boolean>(true);
  const [showAttractionsLayer, setShowAttractionsLayer] =
    useState<boolean>(true);
  const [showStaysLayer, setShowStaysLayer] = useState<boolean>(true);
  const [showPortsLayer, setShowPortsLayer] = useState<boolean>(true);
  const [showWaypointsOnMap, setShowWaypointsOnMap] = useState<boolean>(true);

  // Category Focus Filter
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [trailDifficultyFilter, setTrailDifficultyFilter] =
    useState<string>("all");
  const [searchPinQuery, setSearchPinQuery] = useState<string>("");

  // Selected Entities
  const [selectedTrail, setSelectedTrail] = useState<HikingTrail | null>(
    hikingTrails[0] || null,
  );
  const [selectedWaypoint, setSelectedWaypoint] =
    useState<TrailWaypoint | null>(null);
  const [isMobileSheetExpanded, setIsMobileSheetExpanded] =
    useState<boolean>(false);

  // Recalculate only while this map instance is still mounted.
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => {
      if (mapInstanceRef.current === map) map.invalidateSize();
    }, 320);
    return () => window.clearTimeout(timer);
  }, [isMobileSheetExpanded, isFullscreen, isVisible]);
  const [selectedPin, setSelectedPin] = useState<{
    id: string;
    type: "attraction" | "stay" | "port" | "trailhead";
    name: string;
    categoryLabel: string;
    lat: number;
    lng: number;
    image: string;
    description: string;
    highlights?: string[];
    rawObject?: Attraction | Accommodation | HikingTrail;
  } | null>(null);

  // Trek Simulation State
  const [isSimulatingTrek, setIsSimulatingTrek] = useState<boolean>(false);
  const [simulationProgress, setSimulationProgress] = useState<number>(0);
  const [offlineMapSaved, setOfflineMapSaved] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Distance Calculator
  const [distanceStart, setDistanceStart] = useState<string | null>(null);
  const [distanceEnd, setDistanceEnd] = useState<string | null>(null);

  // Trigger Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Active overlay count for layer control switch badge
  const activeOverlayCount = [
    showTrailsLayer,
    showWaypointsOnMap,
    showAttractionsLayer,
    showStaysLayer,
    showPortsLayer,
  ].filter(Boolean).length;

  // Preset configuration helper for terrain navigation modes
  const applyPreset = (preset: "trekker" | "coastal" | "town") => {
    if (preset === "trekker") {
      setActiveTileStyle("topo");
      setShowTrailsLayer(true);
      setShowWaypointsOnMap(true);
      setShowAttractionsLayer(true);
      showToast(
        "Switched to Trekker Mode (Topographical + Trails + Waypoints)",
      );
    } else if (preset === "coastal") {
      setActiveTileStyle("satellite");
      setShowAttractionsLayer(true);
      setShowPortsLayer(true);
      showToast(
        "Switched to Coastal Explorer (Satellite + Reefs + Beaches + Ports)",
      );
    } else if (preset === "town") {
      setActiveTileStyle("street");
      setShowStaysLayer(true);
      setShowPortsLayer(true);
      setShowAttractionsLayer(true);
      showToast(
        "Switched to Town Navigator (Standard Street + Homestays + Ports)",
      );
    }
  };

  // Close Layer Control Switch popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        layerControlRef.current &&
        !layerControlRef.current.contains(event.target as Node)
      ) {
        if (
          layerControlToggleRef.current?.contains(event.target as Node) ||
          floatingLayerControlToggleRef.current?.contains(event.target as Node)
        ) {
          return;
        }
        setIsLayerControlOpen(false);
      }
    };
    if (isLayerControlOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isLayerControlOpen]);

  // Compile Unified Pins Dataset with Actual Coordinates
  const mapPins = useMemo(() => {
    const pins: any[] = [];

    // Attractions
    if (showAttractionsLayer) {
      pins.push(
        ...attractions
          .filter((a) => a.coordinateStatus !== "unconfirmed")
          .map((a) => ({
            id: a.id,
            type: "attraction" as const,
            name: a.name,
            categoryLabel: a.category.toUpperCase(),
            lat: a.lat,
            lng: a.lng,
            image: a.image,
            description: a.description,
            highlights: a.highlights,
            rawObject: a,
          })),
      );
    }

    // Accommodations
    if (showStaysLayer) {
      pins.push(
        ...accommodations
          .filter((s) => s.coordinates !== null)
          .map((s) => ({
            id: s.id,
            type: "stay" as const,
            name: s.name,
            categoryLabel:
              s.pricePerNight === null
                ? "LODGING · RATE UNCONFIRMED"
                : `LODGING (₱${s.pricePerNight})`,
            lat: s.coordinates!.lat,
            lng: s.coordinates!.lng,
            image: s.image,
            description: s.description,
            rawObject: s,
          })),
      );
    }

    // Ports
    if (showPortsLayer) {
      pins.push(
        {
          id: "port-concepcion",
          type: "port" as const,
          name: "Concepcion Passenger Port",
          categoryLabel: "BOAT TERMINAL",
          lat: 12.9238,
          lng: 121.7058,
          image:
            "/assets/portfolio-placeholder.svg",
          description:
            "Main arrival jetty for passenger boats from Pinamalayan (Oriental Mindoro). Coast Guard & Tourism Assistance desk located here.",
          highlights: [
            "Passenger Boat Jetty",
            "Tourism Registry Desk",
            "Habal-Habal Terminal",
          ],
        },
      );
    }

    // Hiking Trailheads
    if (showTrailsLayer) {
      pins.push(
        ...hikingTrails.map((t) => ({
          id: t.id,
          type: "trailhead" as const,
          name: t.name,
          categoryLabel: `${t.difficulty.toUpperCase()} TREK (${t.distanceKm}km)`,
          lat: t.coordinates[0][0],
          lng: t.coordinates[0][1],
          image: t.image,
          description: t.description,
          highlights: t.highlights,
          rawObject: t,
        })),
      );
    }

    return pins;
  }, [
    showAttractionsLayer,
    showStaysLayer,
    showPortsLayer,
    showTrailsLayer,
    attractions,
    accommodations,
    hikingTrails,
  ]);

  // Filtered Pins according to focus mode and search
  const filteredPins = useMemo(() => {
    return mapPins.filter((pin) => {
      // Search text filter
      if (searchPinQuery.trim()) {
        const query = searchPinQuery.toLowerCase();
        const matchesName = pin.name.toLowerCase().includes(query);
        const matchesDesc = pin.description.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc) return false;
      }

      // Category filter
      if (activeCategory === "all") return true;
      if (activeCategory === "trails") return pin.type === "trailhead";
      if (activeCategory === "beach")
        return (
          pin.rawObject &&
          "category" in pin.rawObject &&
          pin.rawObject.category === "beach"
        );
      if (activeCategory === "landmark")
        return (
          pin.rawObject &&
          "category" in pin.rawObject &&
          pin.rawObject.category === "landmark"
        );
      if (activeCategory === "stay") return pin.type === "stay";
      if (activeCategory === "port") return pin.type === "port";
      return true;
    });
  }, [mapPins, activeCategory, searchPinQuery]);

  // Filtered Trails
  const filteredTrails = useMemo(() => {
    return hikingTrails.filter((trail) => {
      if (
        trailDifficultyFilter !== "all" &&
        trail.difficulty.toLowerCase() !== trailDifficultyFilter.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [trailDifficultyFilter, hikingTrails]);

  // Recenter Map Helper
  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(SIBALE_CENTER, DEFAULT_ZOOM, {
        duration: 1.2,
      });
      showToast("Centered on Sibale Island (Maestro de Campo)");
    }
  };

  // Fly to Pin Helper

  // Fly to Trail Helper
  const handleSelectTrail = (trail: HikingTrail) => {
    setSelectedTrail(trail);
    setSelectedWaypoint(null);
    setIsMobileSheetExpanded(true);
    if (mapInstanceRef.current && trail.coordinates.length > 0) {
      const bounds = L.latLngBounds(trail.coordinates.map((c) => [c[0], c[1]]));
      mapInstanceRef.current.fitBounds(bounds, {
        padding: [60, 60],
        maxZoom: 15.5,
      });
    }
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    let initialResizeTimer: number | undefined;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: SIBALE_CENTER,
        zoom: DEFAULT_ZOOM,
        minZoom: 11,
        maxZoom: 18,
        zoomControl: false, // custom position
        // Leaflet 1.9's CSS zoom timeout can fire after its map pane is removed.
        zoomAnimation: false,
      });

      // Add zoom control in top-right
      L.control.zoom({ position: "topright" }).addTo(map);

      // Create base tile layer
      const config = MAP_STYLES.satellite;
      const tileLayer = L.tileLayer(config.url, {
        attribution: config.attribution,
        maxZoom: config.maxZoom,
        subdomains: config.subdomains || "abc",
      }).addTo(map);

      tileLayerRef.current = tileLayer;

      // Layer groups for markers and polylines
      markersLayerGroupRef.current = L.layerGroup().addTo(map);
      trailsLayerGroupRef.current = L.layerGroup().addTo(map);

      mapInstanceRef.current = map;

      // Invalidate size on load
      initialResizeTimer = window.setTimeout(() => {
        if (mapInstanceRef.current === map) map.invalidateSize();
      }, 250);
    }

    return () => {
      window.clearTimeout(initialResizeTimer);
      const map = mapInstanceRef.current;
      mapInstanceRef.current = null;
      if (map) {
        map.stop();
        map.off();
        map.remove();
      }
      tileLayerRef.current = null;
      markersLayerGroupRef.current = null;
      trailsLayerGroupRef.current = null;
      simulationMarkerRef.current = null;
    };
  }, []);

  // Update Tile Style Layer when activeTileStyle changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const config = MAP_STYLES[activeTileStyle];
    const newTileLayer = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: config.maxZoom,
      subdomains: config.subdomains || "abc",
    }).addTo(map);

    tileLayerRef.current = newTileLayer;
  }, [activeTileStyle]);

  // Render Trails on Leaflet Map
  useEffect(() => {
    if (!mapInstanceRef.current || !trailsLayerGroupRef.current) return;
    const group = trailsLayerGroupRef.current;
    group.clearLayers();

    if (!showTrailsLayer) return;

    hikingTrails.forEach((trail) => {
      const isSelected = selectedTrail?.id === trail.id;
      let trailColor = "#10b981"; // Easy
      if (trail.difficulty === "Moderate") trailColor = "#f59e0b";
      if (trail.difficulty === "Challenging") trailColor = "#f43f5e";

      const latlngs = trail.coordinates.map(
        (c) => [c[0], c[1]] as [number, number],
      );

      // Outer glow polyline if selected
      if (isSelected) {
        const glowLine = L.polyline(latlngs, {
          color: trailColor,
          weight: 10,
          opacity: 0.35,
          lineCap: "round",
          lineJoin: "round",
        });
        group.addLayer(glowLine);
      }

      // Main dashed trail line
      const polyline = L.polyline(latlngs, {
        color: isSelected ? "#22b5d6" : trailColor,
        weight: isSelected ? 4.5 : 3.5,
        opacity: isSelected ? 1.0 : 0.85,
        dashArray: isSelected ? "8, 6" : "6, 5",
        lineCap: "round",
        lineJoin: "round",
      });

      // Trail Click
      polyline.on("click", () => {
        handleSelectTrail(trail);
      });

      // Tooltip on trail
      polyline.bindTooltip(
        `
        <div class="px-1 py-0.5 font-sans">
          <strong class="text-xs font-black block">${escapeHtml(trail.name)}</strong>
          <span class="text-[10px] text-teal-300 font-semibold">${escapeHtml(trail.difficulty)} • ${escapeHtml(trail.distanceKm)} km</span>
        </div>
      `,
        {
          sticky: true,
          className:
            "bg-slate-900/90 text-white rounded-lg border border-teal-500/40",
        },
      );

      group.addLayer(polyline);

      // Render Waypoint Markers if enabled
      if (showWaypointsOnMap && trail.waypoints) {
        trail.waypoints.forEach((wp, idx) => {
          const isStart = wp.type === "start";
          const isSummit = wp.type === "summit";

          let wpBg = "bg-teal-500 text-slate-950";
          if (isStart) wpBg = "bg-emerald-500 text-white";
          if (isSummit) wpBg = "bg-rose-500 text-white animate-pulse";

          const wpIcon = L.divIcon({
            className: "custom-leaflet-icon",
            html: `
              <div class="w-6 h-6 rounded-full ${wpBg} flex items-center justify-center font-black text-[10px] shadow-lg ring-2 ring-white cursor-pointer hover:scale-125 transition-transform">
                ${isSummit ? "★" : idx + 1}
              </div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          const wpMarker = L.marker([wp.lat, wp.lng], { icon: wpIcon });
          wpMarker.bindPopup(`
            <div class="p-3 text-white max-w-[220px]">
              <div class="flex items-center gap-1.5 text-[10px] text-teal-300 font-bold uppercase mb-1">
                <span>Waypoint ${idx + 1}</span> • <span>${escapeHtml(wp.elevationMeters)}m</span>
              </div>
              <h5 class="font-black text-sm text-white">${escapeHtml(wp.name)}</h5>
              <p class="text-xs text-slate-300 mt-1 leading-tight">${escapeHtml(wp.description)}</p>
            </div>
          `);

          wpMarker.on("click", () => {
            setSelectedTrail(trail);
            setSelectedWaypoint(wp);
          });

          group.addLayer(wpMarker);
        });
      }
    });
  }, [showTrailsLayer, selectedTrail, showWaypointsOnMap, hikingTrails]);

  // Render Markers on Leaflet Map
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerGroupRef.current) return;
    const group = markersLayerGroupRef.current;
    group.clearLayers();
    pinMarkersRef.current.clear();

    filteredPins.forEach((pin) => {
      let badgeColor = "bg-emerald-500 text-white";
      let iconSymbol = "📍";

      if (pin.type === "trailhead") {
        badgeColor = "bg-rose-500 text-white";
        iconSymbol = "🥾";
      } else if (pin.type === "stay") {
        badgeColor = "bg-amber-500 text-white";
        iconSymbol = "🏡";
      } else if (pin.type === "port") {
        badgeColor = "bg-cyan-500 text-white";
        iconSymbol = "⚓";
      } else if (
        pin.rawObject &&
        "category" in pin.rawObject &&
        pin.rawObject.category === "beach"
      ) {
        badgeColor = "bg-teal-500 text-white";
        iconSymbol = "🏖️";
      } else if (
        pin.rawObject &&
        "category" in pin.rawObject &&
        pin.rawObject.category === "landmark"
      ) {
        badgeColor = "bg-indigo-600 text-white";
        iconSymbol = "🏛️";
      }

      const customIcon = L.divIcon({
        className: "custom-leaflet-marker",
        html: `
          <div class="relative group cursor-pointer transition-transform duration-200 hover:scale-115">
            <div class="w-9 h-9 rounded-2xl ${badgeColor} flex items-center justify-center text-sm shadow-xl ring-2 ring-white/80">
              <span>${iconSymbol}</span>
            </div>
            <div class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 ${badgeColor}"></div>
          </div>
        `,
        iconSize: [36, 42],
        iconAnchor: [18, 42],
        popupAnchor: [0, -38],
      });

      const marker = L.marker([pin.lat, pin.lng], { icon: customIcon });

      // Interactive Popup with Photo and Details
      const popupContent = document.createElement("div");
      popupContent.className = "w-64 p-0 overflow-hidden text-white font-sans";
      popupContent.innerHTML = `
        <div class="relative h-28 w-full overflow-hidden">
          <img src="${escapeHtml(pin.image)}" alt="${escapeHtml(pin.name)}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-black/20 to-transparent"></div>
          <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-slate-950/80 text-teal-300 border border-white/10">
            ${escapeHtml(pin.categoryLabel)}
          </span>
        </div>
        <div class="p-3.5 space-y-2">
          <h4 class="text-sm font-black text-white leading-snug">${escapeHtml(pin.name)}</h4>
          <p class="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">${escapeHtml(pin.description)}</p>
          <div class="flex items-center justify-between text-[10px] text-teal-400 font-mono pt-1">
            <span>${pin.lat.toFixed(4)}° N, ${pin.lng.toFixed(4)}° E</span>
          </div>
          <div class="pt-2 flex gap-1.5">
            <button id="popup-btn-${escapeHtml(pin.id)}" class="flex-1 py-1.5 px-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs text-center transition-all cursor-pointer">
              ${pin.type === "stay" ? "Book Homestay" : pin.type === "trailhead" ? "View Trail" : "Explore Details"}
            </button>
          </div>
        </div>
      `;

      // Attach button click handler after popup opens
      marker.bindPopup(popupContent);
      marker.on("popupopen", () => {
        setSelectedPin(pin);
        const btn = document.getElementById(`popup-btn-${pin.id}`);
        if (btn) {
          btn.onclick = () => {
            if (pin.type === "stay") {
              onSelectAccommodation(pin.rawObject);
            } else if (pin.type === "trailhead") {
              const t = hikingTrails.find((tr) => tr.id === pin.id);
              if (t) handleSelectTrail(t);
            } else if (pin.rawObject && "category" in pin.rawObject) {
              onSelectAttraction(pin.rawObject);
            }
          };
        }
      });

      marker.on("click", () => {
        setSelectedPin(pin);
        if (pin.type === "trailhead") {
          const t = hikingTrails.find((tr) => tr.id === pin.id);
          if (t) setSelectedTrail(t);
        }
      });

      group.addLayer(marker);
      pinMarkersRef.current.set(pin.id, marker);
    });
  }, [
    filteredPins,
    hikingTrails,
    onSelectAttraction,
    onSelectAccommodation,
  ]);

  // Selection changes decorate existing markers, preserving the open popup.
  useEffect(() => {
    for (const [id, marker] of pinMarkersRef.current) {
      marker.getElement()?.classList.toggle("selected-map-pin", id === selectedPin?.id);
    }
  }, [selectedPin?.id, filteredPins]);

  // Virtual Trek Simulation on Map
  useEffect(() => {
    let interval: any = null;
    if (isSimulatingTrek && selectedTrail) {
      interval = setInterval(() => {
        setSimulationProgress((prev) => {
          if (prev >= 100) {
            setIsSimulatingTrek(false);
            showToast(`Virtual trek completed for ${selectedTrail.name}!`);
            return 100;
          }
          return prev + 2;
        });
      }, 350);
    }
    return () => clearInterval(interval);
  }, [isSimulatingTrek, selectedTrail]);

  // Update Simulation Marker Position on Leaflet
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (
      !isSimulatingTrek ||
      !selectedTrail ||
      selectedTrail.coordinates.length < 2
    ) {
      if (simulationMarkerRef.current) {
        map.removeLayer(simulationMarkerRef.current);
        simulationMarkerRef.current = null;
      }
      return;
    }

    // Interpolate coordinate along trail coordinates
    const coords = selectedTrail.coordinates;
    const totalSegments = coords.length - 1;
    const progressNormalized = (simulationProgress / 100) * totalSegments;
    const segmentIndex = Math.min(
      Math.floor(progressNormalized),
      totalSegments - 1,
    );
    const segmentProgress = progressNormalized - segmentIndex;

    const startPt = coords[segmentIndex];
    const endPt = coords[segmentIndex + 1];

    const currentLat = startPt[0] + (endPt[0] - startPt[0]) * segmentProgress;
    const currentLng = startPt[1] + (endPt[1] - startPt[1]) * segmentProgress;

    const simulatedDistance = (
      selectedTrail.distanceKm *
      (simulationProgress / 100)
    ).toFixed(2);

    const trekIcon = L.divIcon({
      className: "sim-trek-icon",
      html: `
        <div class="relative flex flex-col items-center">
          <div class="w-8 h-8 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center font-black text-sm shadow-[0_0_20px_rgba(34,181,214,1)] ring-2 ring-white animate-bounce">
            🥾
          </div>
          <span class="mt-1 px-2 py-0.5 rounded-md text-[9px] font-black bg-slate-950 text-cyan-300 whitespace-nowrap shadow-md border border-cyan-400/40">
            ${simulatedDistance} km
          </span>
        </div>
      `,
      iconSize: [60, 48],
      iconAnchor: [30, 24],
    });

    if (simulationMarkerRef.current) {
      simulationMarkerRef.current.setLatLng([currentLat, currentLng]);
    } else {
      const marker = L.marker([currentLat, currentLng], {
        icon: trekIcon,
      }).addTo(map);
      simulationMarkerRef.current = marker;
    }
  }, [isSimulatingTrek, simulationProgress, selectedTrail]);

  const handleSelectWaypoint = (waypoint: TrailWaypoint) => {
    setSelectedWaypoint(waypoint);
    mapInstanceRef.current?.flyTo([waypoint.lat, waypoint.lng], 16, { duration: 0.8 });
  };

  // Offline Save Bundle
  const handleSaveOfflineMap = () => {
    if (PORTFOLIO_MODE) { showToast("Offline map downloads are disabled in this mode."); return; }
    const offlinePackage = {
      timestamp: new Date().toISOString(),
      mapPins,
      hikingTrails: hikingTrails,
    };
    localStorage.setItem(
      "concepcion_offline_map_cached",
      JSON.stringify(offlinePackage),
    );
    setOfflineMapSaved(true);
    showToast(
      "Map coordinates and trail descriptions saved. Map tiles still require internet.",
    );
    setTimeout(() => setOfflineMapSaved(false), 3000);
  };

  // GPX Download
  const handleExportTrailGPX = (trail: HikingTrail) => {
    if (PORTFOLIO_MODE) { showToast("GPX downloads are disabled in this mode."); return; }
    const gpxData = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="TaraSibale" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${escapeHtml(trail.name)}</name>
    <desc>${escapeHtml(trail.description)} Route data is unverified. Confirm conditions locally before setting out.</desc>
    <author><name>TaraSibale</name></author>
    <time>${new Date().toISOString()}</time>
  </metadata>
  <trk>
    <name>${escapeHtml(trail.name)}</name>
    <desc>Difficulty: ${escapeHtml(trail.difficulty)} | Distance: ${escapeHtml(trail.distanceKm)}km | Peak: ${trail.peakElevationMeters}m</desc>
    <trkseg>
      ${trail.coordinates.map((c) => `<trkpt lat="${c[0]}" lon="${c[1]}"><ele>${trail.peakElevationMeters * 0.7}</ele></trkpt>`).join("\n      ")}
    </trkseg>
  </trk>
  ${trail.waypoints
    .map(
      (wp) => `
  <wpt lat="${wp.lat}" lon="${wp.lng}">
    <ele>${wp.elevationMeters || 0}</ele>
    <name>${escapeHtml(wp.name)}</name>
    <desc>${escapeHtml(wp.description)}</desc>
    <type>${wp.type}</type>
  </wpt>`,
    )
    .join("")}
</gpx>`;

    const blob = new Blob([gpxData], { type: "application/gpx+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${trail.id}-sibale-route.gpx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded GPX file for ${escapeHtml(trail.name)}`);
  };

  // Distance Calculation
  const calculateDistance = () => {
    if (!distanceStart || !distanceEnd) return null;
    const pin1 = mapPins.find((p) => p.id === distanceStart);
    const pin2 = mapPins.find((p) => p.id === distanceEnd);
    if (!pin1 || !pin2) return null;

    const R = 6371; // km
    const dLat = ((pin2.lat - pin1.lat) * Math.PI) / 180;
    const dLng = ((pin2.lng - pin1.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((pin1.lat * Math.PI) / 180) *
        Math.cos((pin2.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distKm = (R * c).toFixed(2);
    const boatMins = Math.round(Number(distKm) * 6 + 5);
    const habalMins = Math.round(Number(distKm) * 4 + 3);
    const hikeHours = (Number(distKm) / 3.2).toFixed(1);
    return {
      distKm,
      boatMins,
      habalMins,
      hikeHours,
      from: pin1.name,
      to: pin2.name,
    };
  };

  const distInfo = calculateDistance();

  // Simulated metrics
  const simulatedDistance = selectedTrail
    ? (selectedTrail.distanceKm * (simulationProgress / 100)).toFixed(2)
    : "0.00";
  const simulatedAltitude = selectedTrail
    ? Math.round(
        (selectedTrail.elevationProfile[0]?.elevationMeters || 10) +
          (selectedTrail.peakElevationMeters -
            (selectedTrail.elevationProfile[0]?.elevationMeters || 10)) *
            (simulationProgress / 100),
      )
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast alert */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-8 right-6 z-50 px-4 py-3 rounded-2xl bg-slate-950/95 border border-teal-500/50 text-teal-200 text-xs font-bold shadow-2xl flex items-center gap-2.5 backdrop-blur-xl animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Streamlined Control Bar - Compact & Unobtrusive */}
      <div
        className={`p-4 sm:p-5 rounded-3xl border transition-all ${
          isDarkMode
            ? "bg-[#061e2c]/90 border-white/15 text-white"
            : "bg-white/95 border-slate-200 text-slate-900 shadow-sm"
        }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Title & Island Geo Tag */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Sibale Island Map
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-teal-500/20 text-teal-800 dark:text-teal-300 border border-teal-500/30">
                12.924°N, 121.709°E • Concepcion, Romblon
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Explore satellite, terrain, and street maps. Confirm routes locally before relying on them for navigation.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Tile Switcher Pills */}
            <div className="flex flex-wrap items-center p-1 rounded-2xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10">
              {(
                ["satellite", "topo", "terrain", "street"] as TileStyleKey[]
              ).map((style) => (
                <button
                  key={style}
                  onClick={() => {
                    setActiveTileStyle(style);
                    showToast(`Switched map view to ${MAP_STYLES[style].name}`);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTileStyle === style
                      ? "bg-teal-500 text-slate-950 font-black shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                  title={`${MAP_STYLES[style].name} - ${MAP_STYLES[style].tagline}`}>
                  <span>{MAP_STYLES[style].icon}</span>
                  <span className="hidden xl:inline">
                    {MAP_STYLES[style].name
                      .replace(" View", "")
                      .replace(" Map", "")}
                  </span>
                  <span className="xl:hidden">{MAP_STYLES[style].badge}</span>
                </button>
              ))}
            </div>

            {/* Layer Control Switch Drawer Toggle Button */}
            <button
              id="map-layer-control-toggle"
              ref={layerControlToggleRef}
              aria-expanded={isLayerControlOpen}
              onClick={() => setIsLayerControlOpen((open) => !open)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                isLayerControlOpen
                  ? "bg-teal-500 text-slate-950 border-teal-400 font-black shadow-md"
                  : "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-white/15 hover:bg-teal-500/20 hover:text-teal-600 dark:hover:text-teal-300"
              }`}
              title="Open Terrain Layer Controls & Feature Toggles">
              <Layers className="w-3.5 h-3.5 text-teal-500" />
              <span className="hidden sm:inline">Layers</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-teal-500/20 text-teal-800 dark:text-teal-200">
                {activeOverlayCount}
              </span>
            </button>

            {/* Recenter Button */}
            <button
              onClick={handleRecenter}
              title="Recenter Map on Sibale Island"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/15 hover:bg-teal-500/20 hover:text-teal-600 dark:hover:text-teal-300 transition-all cursor-pointer">
              <Crosshair className="w-3.5 h-3.5 text-teal-500" />
              <span>Recenter</span>
            </button>

            {/* Offline Bundle Button */}
            <button
              disabled={PORTFOLIO_MODE}
              title="Save map pins and trail descriptions. Map tiles require internet."
              onClick={handleSaveOfflineMap}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                offlineMapSaved
                  ? "bg-teal-600 text-white"
                  : "bg-teal-500/20 text-teal-900 dark:text-teal-300 border border-teal-500/30 hover:bg-teal-500/30"
              }`}>
              {offlineMapSaved ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {offlineMapSaved ? "Offline Bundle Ready" : PORTFOLIO_MODE ? "Offline Save Unavailable" : "Save Map Data"}
              </span>
            </button>
          </div>
        </div>

        {/* Clean Filter Tabs Bar - Sits ABOVE the map without blocking */}
        <div className="mt-4 pt-3.5 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1">
              Filter:
            </span>
            {[
              { id: "all", label: `All (${mapPins.length})` },
              { id: "trails", label: `🥾 Trails (${hikingTrails.length})` },
              { id: "beach", label: "🏖️ Beaches" },
              { id: "landmark", label: "🏛️ Heritage" },
              { id: "stay", label: "🏡 Homestays" },
              { id: "port", label: "⚓ Ports" },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-teal-500 text-slate-950 font-black shadow-sm"
                    : isDarkMode
                      ? "bg-white/5 text-slate-300 hover:bg-white/15 border border-white/10"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
                }`}>
                {cat.label}
              </button>
            ))}
          </div>

          {/* Quick Search on Map Markers */}
          <div className="relative w-full min-w-0 sm:w-auto sm:min-w-[200px] sm:max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search map places..."
              value={searchPinQuery}
              onChange={(e) => setSearchPinQuery(e.target.value)}
              className={`w-full pl-8 pr-3 py-1.5 rounded-xl text-xs border ${
                isDarkMode
                  ? "bg-slate-900/80 border-white/15 text-white placeholder:text-slate-500"
                  : "bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400"
              }`}
            />
          </div>
        </div>
      </div>

      {/* Main Map Canvas and Sidebar Grid */}
      <div
        className={`grid grid-cols-1 ${isFullscreen ? "fixed inset-0 z-50 p-4 bg-slate-950" : "lg:grid-cols-3"} gap-6`}>
        {/* Real Leaflet Map Container - Completely Unblocked */}
        <div
          className={`${isFullscreen ? "h-full" : "lg:col-span-2 self-start h-[calc(100dvh-200px)] min-h-[460px] sm:h-[620px] lg:h-[740px]"} relative rounded-3xl border overflow-hidden shadow-2xl ${
            isDarkMode
              ? "border-white/15 bg-slate-950"
              : "border-slate-300 bg-slate-900"
          }`}>
          {/* Leaflet DOM Node */}
          <div ref={mapContainerRef} className="w-full h-full z-0" />

          {/* Floating Map Header Overlay (Sleek & Non-intrusive in top-left) */}
          <div className="absolute top-3 sm:top-4 left-3 sm:left-4 z-20 flex items-center gap-2 bg-slate-950/85 backdrop-blur-md px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl border border-white/20 text-white shadow-xl pointer-events-auto max-w-[calc(100%-190px)] sm:max-w-none">
            <div className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-ping shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-black block leading-none truncate">
                Maestro de Campo (Sibale)
              </span>
              <span className="text-[10px] text-teal-300 font-mono truncate block sm:inline">
                Estimated elevation • {MAP_STYLES[activeTileStyle].name}
              </span>
            </div>
          </div>

          {/* Floating Controls in Top-Right (Layers, Recenter, Fullscreen) */}
          <div className="absolute top-3 sm:top-4 right-14 z-20 flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
            {/* Layer Control Switch Button */}
            <button
              ref={floatingLayerControlToggleRef}
              aria-expanded={isLayerControlOpen}
              onClick={() => setIsLayerControlOpen((open) => !open)}
              className={`min-h-[44px] flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-xl backdrop-blur-md border cursor-pointer ${
                isLayerControlOpen
                  ? "bg-teal-500 text-slate-950 border-teal-300 ring-2 ring-teal-400/50"
                  : "bg-slate-950/85 text-teal-300 hover:text-white border-white/20"
              }`}
              title="Toggle Map Views & Terrain Overlays">
              <Layers className="w-4 h-4 text-teal-400 shrink-0" />
              <span className="hidden sm:inline font-bold">
                Layers:{" "}
                {MAP_STYLES[activeTileStyle].name
                  .replace(" View", "")
                  .replace(" Map", "")}
              </span>
              <span className="sm:hidden font-bold">
                {MAP_STYLES[activeTileStyle].badge}
              </span>
              <span className="w-2 h-2 rounded-full bg-teal-400 shrink-0" />
            </button>

            {/* Recenter Button */}
            <button
              onClick={handleRecenter}
              title="Recenter on Sibale Island"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/20 text-teal-300 hover:text-white shadow-xl cursor-pointer transition-all">
              <Crosshair className="w-4 h-4" />
            </button>

            {/* Fullscreen Button */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              title={isFullscreen ? "Exit Fullscreen" : "Expand Fullscreen Map"}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/20 text-teal-300 hover:text-white shadow-xl cursor-pointer transition-all">
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Interactive Floating Layer Control Switch Panel */}
          <SurfacePresence>{isLayerControlOpen && (
            <AnimatedSurface
              ref={layerControlRef}
              className="absolute top-16 right-4 sm:right-14 z-30 w-[calc(100%-2rem)] sm:w-[380px] max-h-[calc(100%-5rem)] overflow-y-auto rounded-3xl p-5 border border-white/20 bg-slate-950/95 backdrop-blur-2xl shadow-2xl space-y-4 animate-fade-in text-white pointer-events-auto custom-scrollbar">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white leading-none">
                      Map View & Layer Control
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Toggle terrain navigation imagery & layers
                    </p>
                  </div>
                </div>
                <CloseButton label="Close layers panel" tone="inverse" onClick={() => setIsLayerControlOpen(false)} autoFocus />
              </div>

              {/* Section 1: Base Map Views */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-400">
                    1. Base Map View
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    4 Imagery Styles
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {(Object.keys(MAP_STYLES) as TileStyleKey[]).map(
                    (styleKey) => {
                      const style = MAP_STYLES[styleKey];
                      const isSelected = activeTileStyle === styleKey;
                      return (
                        <div
                          key={styleKey}
                          onClick={() => {
                            setActiveTileStyle(styleKey);
                            showToast(`Map view changed to: ${style.name}`);
                          }}
                          className={`p-3 rounded-2xl border text-left cursor-pointer transition-all relative ${
                            isSelected
                              ? "bg-teal-500/15 border-teal-400 ring-1 ring-teal-400/50 shadow-md"
                              : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                          }`}>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="text-xl shrink-0">
                                {style.icon}
                              </span>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-black text-white leading-tight">
                                    {style.name}
                                  </span>
                                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-white/10 text-teal-300 uppercase">
                                    {style.badge}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-400 block mt-0.5 font-medium">
                                  {style.tagline}
                                </span>
                              </div>
                            </div>

                            {/* Radio Checkmark */}
                            <div
                              className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 mt-0.5 ${
                                isSelected
                                  ? "bg-teal-400 border-teal-400 text-slate-950"
                                  : "border-white/30"
                              }`}>
                              {isSelected && (
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              )}
                            </div>
                          </div>

                          <p className="text-[10px] text-slate-300 mt-2 leading-relaxed">
                            {style.description}
                          </p>

                          <div className="mt-2 pt-1.5 border-t border-white/5 flex flex-wrap gap-1">
                            {style.features.map((feat, fi) => (
                              <span
                                key={fi}
                                className="px-1.5 py-0.5 rounded text-[9px] bg-slate-900/80 text-teal-300/80 font-mono">
                                • {feat}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              </div>

              {/* Section 2: Terrain Navigation Overlays */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-400">
                    2. Terrain Navigation Overlays
                  </span>
                  <span className="text-[10px] text-teal-300 font-mono">
                    {activeOverlayCount} / 5 Active
                  </span>
                </div>

                <div className="space-y-1.5">
                  {/* Hiking Trails */}
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 cursor-pointer transition-all">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🥾</span>
                      <div>
                        <div className="text-xs font-bold text-white">
                          Hiking Trails & Ridges
                        </div>
                        <div className="text-[10px] text-slate-400">
                          GPS polyline vectors & difficulty colors
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {showTrailsLayer ? (
                        <Eye className="w-3.5 h-3.5 text-teal-400" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <input
                        type="checkbox"
                        checked={showTrailsLayer}
                        onChange={(e) => setShowTrailsLayer(e.target.checked)}
                        className="w-4 h-4 rounded accent-teal-400 cursor-pointer"
                      />
                    </div>
                  </label>

                  {/* Waypoints & Summits */}
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 cursor-pointer transition-all">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🚩</span>
                      <div>
                        <div className="text-xs font-bold text-white">
                          Trail Waypoints & Summits
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Elevation milestone tags (356m MASL)
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {showWaypointsOnMap ? (
                        <Eye className="w-3.5 h-3.5 text-teal-400" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <input
                        type="checkbox"
                        checked={showWaypointsOnMap}
                        onChange={(e) =>
                          setShowWaypointsOnMap(e.target.checked)
                        }
                        className="w-4 h-4 rounded accent-teal-400 cursor-pointer"
                      />
                    </div>
                  </label>

                  {/* Attractions & Beaches */}
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 cursor-pointer transition-all">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🏖️</span>
                      <div>
                        <div className="text-xs font-bold text-white">
                          Beaches & Landmarks
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Bachawan, Dampali, Spanish tower
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {showAttractionsLayer ? (
                        <Eye className="w-3.5 h-3.5 text-teal-400" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <input
                        type="checkbox"
                        checked={showAttractionsLayer}
                        onChange={(e) =>
                          setShowAttractionsLayer(e.target.checked)
                        }
                        className="w-4 h-4 rounded accent-teal-400 cursor-pointer"
                      />
                    </div>
                  </label>

                  {/* Homestays & Lodging */}
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 cursor-pointer transition-all">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🏡</span>
                      <div>
                        <div className="text-xs font-bold text-white">
                          Community Homestays
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Island lodges & village stays
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {showStaysLayer ? (
                        <Eye className="w-3.5 h-3.5 text-teal-400" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <input
                        type="checkbox"
                        checked={showStaysLayer}
                        onChange={(e) => setShowStaysLayer(e.target.checked)}
                        className="w-4 h-4 rounded accent-teal-400 cursor-pointer"
                      />
                    </div>
                  </label>

                  {/* Ports */}
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 cursor-pointer transition-all">
                    <div className="flex items-center gap-2">
                      <span className="text-base">⚓</span>
                      <div>
                        <div className="text-xs font-bold text-white">
                          Passenger Ports
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Concepcion passenger jetty
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {showPortsLayer ? (
                        <Eye className="w-3.5 h-3.5 text-teal-400" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <input
                        type="checkbox"
                        checked={showPortsLayer}
                        onChange={(e) => setShowPortsLayer(e.target.checked)}
                        className="w-4 h-4 rounded accent-teal-400 cursor-pointer"
                      />
                    </div>
                  </label>
                </div>
              </div>

              {/* Section 3: Navigation Presets */}
              <div className="pt-2 border-t border-white/10 space-y-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-400 block">
                  3. Quick Navigation Presets
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => applyPreset("trekker")}
                    className="p-2 rounded-xl bg-white/5 hover:bg-teal-500/20 text-slate-200 hover:text-teal-300 border border-white/10 text-center transition-all cursor-pointer"
                    title="Switch to Topographical Map + Trails + Waypoints">
                    <span className="text-sm block">🥾</span>
                    <span className="text-[10px] font-bold block mt-0.5">
                      Trekker
                    </span>
                  </button>
                  <button
                    onClick={() => applyPreset("coastal")}
                    className="p-2 rounded-xl bg-white/5 hover:bg-teal-500/20 text-slate-200 hover:text-teal-300 border border-white/10 text-center transition-all cursor-pointer"
                    title="Switch to Satellite View + Beaches + Ports">
                    <span className="text-sm block">🏖️</span>
                    <span className="text-[10px] font-bold block mt-0.5">
                      Coastal
                    </span>
                  </button>
                  <button
                    onClick={() => applyPreset("town")}
                    className="p-2 rounded-xl bg-white/5 hover:bg-teal-500/20 text-slate-200 hover:text-teal-300 border border-white/10 text-center transition-all cursor-pointer"
                    title="Switch to Standard Street + Homestays + Ports">
                    <span className="text-sm block">🗺️</span>
                    <span className="text-[10px] font-bold block mt-0.5">
                      Town
                    </span>
                  </button>
                </div>
              </div>
            </AnimatedSurface>
          )}</SurfacePresence>

          {/* Floating Bottom Legend - Compact, Semitransparent Pill */}
          <div
            className={`absolute ${selectedTrail ? "bottom-20 lg:bottom-4" : "bottom-4"} left-3 sm:left-4 right-3 sm:right-4 z-20 bg-slate-950/85 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl border border-white/20 text-[10px] sm:text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shadow-xl pointer-events-auto ${isMobileSheetExpanded ? "hidden lg:flex" : "flex"}`}>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />{" "}
                Challenging Trail
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />{" "}
                Moderate Trail
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />{" "}
                Easy / Beach
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Port &
                Medical
              </span>
            </div>
            <div className="text-[10px] font-mono text-teal-300">
              {isOffline
                ? "Saved Coordinates · Tiles Need Internet"
                : MAP_STYLES[activeTileStyle].name}
            </div>
          </div>

          {/* Mobile Collapsible / Swipeable Bottom Sheet for Active Trail Dossier */}
          <SurfacePresence>{selectedTrail && !isFullscreen && (
            <MobileTrailDossier
              isMobileSheetExpanded={isMobileSheetExpanded}
              setIsMobileSheetExpanded={setIsMobileSheetExpanded}
              selectedTrail={selectedTrail}
              simulationProgress={simulationProgress}
              simulatedDistance={simulatedDistance}
              simulatedAltitude={simulatedAltitude}
              isSimulatingTrek={isSimulatingTrek}
              setIsSimulatingTrek={setIsSimulatingTrek}
              setSimulationProgress={setSimulationProgress}
              isDarkMode={isDarkMode}
              selectedWaypoint={selectedWaypoint}
              handleSelectWaypoint={handleSelectWaypoint}
              handleExportTrailGPX={handleExportTrailGPX}
            />
          )}</SurfacePresence>

        </div>

        {/* Right Column: Hiking Route Dossier / Pin Details & Distance Desk (Desktop View) */}
        {!isFullscreen && (
          <div
            role="region"
            aria-label="Map location details and route calculator"
            tabIndex={0}
            className="hidden lg:block lg:max-h-[740px] lg:overflow-y-auto lg:overscroll-contain space-y-6 custom-scrollbar">
            {/* Active Trail Dossier Card */}
            {selectedTrail && (
              <DesktopTrailDossier
                isDarkMode={isDarkMode}
                selectedTrail={selectedTrail}
                simulationProgress={simulationProgress}
                simulatedDistance={simulatedDistance}
                simulatedAltitude={simulatedAltitude}
                isSimulatingTrek={isSimulatingTrek}
                setIsSimulatingTrek={setIsSimulatingTrek}
                setSimulationProgress={setSimulationProgress}
                selectedWaypoint={selectedWaypoint}
                handleSelectWaypoint={handleSelectWaypoint}
                handleExportTrailGPX={handleExportTrailGPX}
              />
            )}

            {/* Distance & Travel Time Calculator */}
            <MapDistanceCalculator pins={mapPins} startId={distanceStart} endId={distanceEnd}
              onStartChange={setDistanceStart} onEndChange={setDistanceEnd} estimate={distInfo} isDarkMode={isDarkMode} />
          </div>
        )}
      </div>

      {/* Mobile Island Distance & Route Calculator (on screens < lg) */}
      {!isFullscreen && (
        <div className="block lg:hidden">
          <MapDistanceCalculator pins={mapPins} startId={distanceStart} endId={distanceEnd}
            onStartChange={setDistanceStart} onEndChange={setDistanceEnd} estimate={distInfo} isDarkMode={isDarkMode} mobile />
        </div>
      )}

      {/* Directory of Landmarks & Hiking Trails Below Map */}
      <div
        className={`p-6 rounded-3xl border backdrop-blur-xl ${
          isDarkMode
            ? "bg-slate-900/60 border-white/15 text-white"
            : "bg-white/85 border-slate-200 text-slate-900 shadow-sm"
        }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-black flex items-center gap-2 text-slate-900 dark:text-white">
              <Footprints className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              Sibale Island Hiking & Trekking Routes Directory
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Select a route to locate it on the map and view its estimated elevation profile.
            </p>
          </div>

          {/* Difficulty filter buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {["all", "easy", "moderate", "challenging"].map((diff) => (
              <button
                key={diff}
                onClick={() => setTrailDifficultyFilter(diff)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                  trailDifficultyFilter === diff
                    ? "bg-teal-500 text-slate-950 font-black shadow-sm"
                    : isDarkMode
                      ? "bg-white/5 text-slate-300 hover:bg-white/10"
                      : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}>
                {diff === "all" ? "All Difficulties" : diff}
              </button>
            ))}
          </div>
        </div>

        {/* Trail Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrails.map((trail) => {
            const isSelected = selectedTrail?.id === trail.id;
            return (
              <div
                key={trail.id}
                onClick={() => {
                  handleSelectTrail(trail);
                  // smooth scroll to map
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`group rounded-3xl border overflow-hidden transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between shadow-sm ${
                  isSelected
                    ? "border-teal-500 bg-teal-500/10 dark:bg-slate-900/90 ring-2 ring-teal-500/50 shadow-xl"
                    : isDarkMode
                      ? "border-white/10 bg-slate-900/60 hover:border-teal-500/50 hover:bg-slate-900/90"
                      : "border-slate-200 bg-white hover:border-teal-500/50 hover:shadow-md"
                }`}>
                <div>
                  {/* Photo Header */}
                  <div className="relative h-44 overflow-hidden bg-slate-900">
                    <img
                      src={trail.image}
                      alt={trail.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-black/20" />

                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span
                        data-difficulty={trail.difficulty}
                        className="trail-difficulty-badge px-2.5 py-1 rounded-full uppercase shadow-md">
                        {trail.difficulty}
                      </span>
                      {trail.isPopular && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Top Trail
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white font-bold">
                      <span className="bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                        {trail.distanceKm} km
                      </span>
                      <span className="bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 text-teal-300">
                        Peak: {trail.peakElevationMeters}m
                      </span>
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-5 space-y-2.5">
                    <h4 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-300 transition-colors leading-snug">
                      {trail.name}
                    </h4>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                      <span className="truncate">{trail.barangay}</span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {trail.description}
                    </p>

                    {/* Highlights tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {trail.highlights.slice(0, 2).map((h, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200 dark:bg-white/10 dark:text-teal-200 dark:border-white/15">
                          ✓ {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-5 pt-0 border-t border-slate-100 dark:border-white/5 mt-3 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Est: {trail.estimatedDuration}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectTrail(trail);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold text-teal-700 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-white/10 transition-colors cursor-pointer">
                    <span>View on Map</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
