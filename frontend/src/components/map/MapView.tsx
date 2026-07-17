import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { Layers, X } from "lucide-react";
import type { BlockedRoad, Disaster, EvacuationRoute, Hospital, RescueTeam, SOSRequest, Shelter } from "../../types";
import { formatLabel } from "../../lib/utils";

const MARKER_COLORS: Record<string, string> = {
  disaster: "#dc2626",
  shelter: "#059669",
  hospital: "#2563eb",
  team: "#d97706",
  sos: "#b91c1c",
};

function divIcon(color: string, symbol: string, size = 28, fontSize = 14) {
  return L.divIcon({
    className: "",
    html: `<div style="background:${color};width:${size}px;height:${size}px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4);font-size:${fontSize}px;color:white;font-weight:700;">${symbol}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

const icons = {
  disaster: divIcon(MARKER_COLORS.disaster, "!", 28, 16),
  shelter: divIcon(MARKER_COLORS.shelter, "S", 28, 14),
  hospital: divIcon(MARKER_COLORS.hospital, "H", 28, 14),
  team: divIcon(MARKER_COLORS.team, "R", 28, 14),
  sos: divIcon(MARKER_COLORS.sos, "SOS", 32, 9),
};

interface MapViewProps {
  center?: [number, number];
  zoom?: number;
  height?: string;
  disasters?: Disaster[];
  shelters?: Shelter[];
  hospitals?: Hospital[];
  rescueTeams?: RescueTeam[];
  blockedRoads?: BlockedRoad[];
  evacuationRoutes?: EvacuationRoute[];
  sosRequests?: SOSRequest[];
}

function FlyToCenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1]]);
  return null;
}

export function MapView({
  center = [13.0827, 80.2707],
  zoom = 12,
  height = "600px",
  disasters = [],
  shelters = [],
  hospitals = [],
  rescueTeams = [],
  blockedRoads = [],
  evacuationRoutes = [],
  sosRequests = [],
}: MapViewProps) {
  const [layers, setLayers] = useState({
    disasters: true,
    shelters: true,
    hospitals: true,
    teams: true,
    roads: true,
    routes: true,
    sos: true,
  });
  // Collapsed by default on narrow screens so the panel doesn't cover most of the map.
  const [panelOpen, setPanelOpen] = useState(() => typeof window === "undefined" || window.innerWidth >= 640);

  const toggle = (key: keyof typeof layers) => setLayers((l) => ({ ...l, [key]: !l[key] }));

  const allLayerToggles: { key: keyof typeof layers; label: string; count: number; color: string }[] = [
    { key: "disasters", label: "Disasters", count: disasters.length, color: MARKER_COLORS.disaster },
    { key: "shelters", label: "Shelters", count: shelters.length, color: MARKER_COLORS.shelter },
    { key: "hospitals", label: "Hospitals", count: hospitals.length, color: MARKER_COLORS.hospital },
    { key: "teams", label: "Rescue Teams", count: rescueTeams.length, color: MARKER_COLORS.team },
    { key: "sos", label: "SOS Requests", count: sosRequests.length, color: MARKER_COLORS.sos },
    { key: "roads", label: "Blocked Roads", count: blockedRoads.length, color: "#64748b" },
    { key: "routes", label: "Evacuation Routes", count: evacuationRoutes.length, color: "#0891b2" },
  ];
  const layerToggles = allLayerToggles.filter((t) => t.count > 0);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800" style={{ height }}>
      {panelOpen ? (
        <div className="absolute right-3 top-3 z-[400] flex max-w-[80vw] flex-col gap-1 rounded-xl border border-slate-200 bg-white/95 p-2.5 text-xs shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <div className="mb-1 flex items-center justify-between gap-3">
            <span className="font-semibold text-slate-500 dark:text-slate-400">Map layers</span>
            <button
              onClick={() => setPanelOpen(false)}
              aria-label="Hide map layers panel"
              className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {layerToggles.map((t) => (
            <label key={t.key} className="flex items-center gap-2 rounded py-1.5 text-slate-700 dark:text-slate-200">
              <input type="checkbox" checked={layers[t.key]} onChange={() => toggle(t.key)} className="h-4 w-4 accent-brand-600" />
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: t.color }} />
              <span>
                {t.label} ({t.count})
              </span>
            </label>
          ))}
        </div>
      ) : (
        <button
          onClick={() => setPanelOpen(true)}
          aria-label="Show map layers panel"
          className="absolute right-3 top-3 z-[400] flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200"
        >
          <Layers className="h-4 w-4" /> Layers
        </button>
      )}

      <MapContainer center={center} zoom={zoom} style={{ height: "100%", width: "100%" }}>
        <FlyToCenter center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {layers.disasters &&
          disasters.map((d) => (
            <Marker key={`d-${d.id}`} position={[d.lat, d.lng]} icon={icons.disaster} title={`Disaster: ${d.title}`} alt={`Disaster: ${d.title}`}>
              <Popup>
                <strong>{d.title}</strong>
                <br />
                {formatLabel(d.type)} · {formatLabel(d.severity)} severity
                <br />
                {d.region}
                <br />
                Affected: {d.affected_population.toLocaleString()}
              </Popup>
            </Marker>
          ))}

        {layers.shelters &&
          shelters.map((s) => (
            <Marker key={`s-${s.id}`} position={[s.lat, s.lng]} icon={icons.shelter} title={`Shelter: ${s.name}`} alt={`Shelter: ${s.name}`}>
              <Popup>
                <strong>{s.name}</strong>
                <br />
                {s.address}
                <br />
                Occupancy: {s.occupancy}/{s.capacity}
                <br />
                Food: {s.food_available ? "Yes" : "No"} · Water: {s.water_available ? "Yes" : "No"} · Medical:{" "}
                {s.medical_available ? "Yes" : "No"}
              </Popup>
            </Marker>
          ))}

        {layers.hospitals &&
          hospitals.map((h) => (
            <Marker key={`h-${h.id}`} position={[h.lat, h.lng]} icon={icons.hospital} title={`Hospital: ${h.name}`} alt={`Hospital: ${h.name}`}>
              <Popup>
                <strong>{h.name}</strong>
                <br />
                {h.address}
                <br />
                Beds available: {h.beds_available}
                <br />
                {h.contact}
              </Popup>
            </Marker>
          ))}

        {layers.teams &&
          rescueTeams.map((t) => (
            <Marker key={`t-${t.id}`} position={[t.lat, t.lng]} icon={icons.team} title={`Rescue team: ${t.name}`} alt={`Rescue team: ${t.name}`}>
              <Popup>
                <strong>{t.name}</strong>
                <br />
                {formatLabel(t.type)} team · {t.members_count} members
                <br />
                Status: {formatLabel(t.status)}
              </Popup>
            </Marker>
          ))}

        {layers.sos &&
          sosRequests.map((r) => (
            <Marker key={`r-${r.id}`} position={[r.lat, r.lng]} icon={icons.sos} title={`SOS request #${r.id}`} alt={`SOS request #${r.id}`}>
              <Popup>
                <strong>SOS #{r.id}</strong> — {formatLabel(r.emergency_type)}
                <br />
                {r.message || "No message provided"}
                <br />
                Priority: {formatLabel(r.priority)} · Status: {formatLabel(r.status)}
              </Popup>
            </Marker>
          ))}

        {layers.roads &&
          blockedRoads.map((r) => (
            <Polyline key={`br-${r.id}`} positions={r.coordinates} pathOptions={{ color: "#64748b", weight: 5, dashArray: "6 6" }}>
              <Popup>
                <strong>{r.name}</strong>
                <br />
                Blocked: {r.reason}
              </Popup>
            </Polyline>
          ))}

        {layers.routes &&
          evacuationRoutes.map((r) => (
            <Polyline key={`ev-${r.id}`} positions={r.coordinates} pathOptions={{ color: "#0891b2", weight: 4 }}>
              <Popup>
                <strong>{r.name}</strong>
                <br />
                Evacuation route
              </Popup>
            </Polyline>
          ))}
      </MapContainer>
    </div>
  );
}
