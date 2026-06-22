import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import { Map as MapIcon, Loader2 } from "lucide-react";
import type { RiskReport } from "@/contexts/AppContext";

// ── Fix Leaflet default icons broken by Vite bundling ────────────────────────
(L.Icon.Default.prototype as unknown as Record<string, unknown>)["_getIconUrl"] = undefined;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ── Risk level definitions ────────────────────────────────────────────────────
type RiskLevel = "High" | "Medium" | "Low";

const RISK_GROUPS: {
  level: RiskLevel;
  emoji: string;
  color: string;
  labelColor: string;
  issues: string[];
}[] = [
  {
    level: "High",
    emoji: "🔴",
    color: "#EF4444",
    labelColor: "#FCA5A5",
    issues: ["Harassment", "Assault", "Theft"],
  },
  {
    level: "Medium",
    emoji: "🟠",
    color: "#F97316",
    labelColor: "#FDBA74",
    issues: ["Poor Lighting", "Suspicious Activity"],
  },
  {
    level: "Low",
    emoji: "🟡",
    color: "#EAB308",
    labelColor: "#FDE047",
    issues: ["Isolated Area", "Broken Infrastructure"],
  },
];

function getRisk(issueType: string): (typeof RISK_GROUPS)[number] {
  return (
    RISK_GROUPS.find((g) => g.issues.includes(issueType)) ?? RISK_GROUPS[2]
  );
}

// ── Custom pin marker ─────────────────────────────────────────────────────────
function makeMarkerIcon(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 9.333 14 22 14 22S28 23.333 28 14C28 6.268 21.732 0 14 0z"
      fill="${color}" stroke="white" stroke-width="1.5"/>
    <circle cx="14" cy="14" r="5" fill="white" opacity="0.9"/>
  </svg>`;
  return L.divIcon({
    className: "",
    html: svg,
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -40],
  });
}

// ── Nominatim fallback (for old reports without GPS coords) ───────────────────
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function geocode(location: string): Promise<[number, number] | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(location)}`;
    const res = await fetch(url, {
      headers: { "Accept-Language": "en", "User-Agent": "SafeTapPlus/1.0" },
    });
    const data = (await res.json()) as Array<{ lat: string; lon: string }>;
    if (data.length > 0) return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
  } catch {
    // ignore
  }
  return null;
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface MappedReport extends RiskReport {
  coords: [number, number];
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function CommunityMap() {
  const [mapped, setMapped] = useState<MappedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [geocoding, setGeocoding] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const snap = await getDocs(collection(db, "riskReports"));
      const reports = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<RiskReport, "id">),
      }));
      setTotal(reports.length);

      if (cancelled) return;

      // Split: reports with stored GPS vs those needing geocoding
      const withCoords: MappedReport[] = [];
      const needsGeocode: RiskReport[] = [];

      for (const r of reports) {
        if (r.lat !== undefined && r.lng !== undefined) {
          withCoords.push({ ...r, coords: [r.lat, r.lng] });
        } else {
          needsGeocode.push(r);
        }
      }

      // Show GPS-pinned reports immediately
      if (!cancelled) setMapped([...withCoords]);

      // Geocode legacy reports one by one (rate-limited)
      if (needsGeocode.length > 0 && !cancelled) {
        setGeocoding(true);
        for (let i = 0; i < needsGeocode.length; i++) {
          if (cancelled) break;
          if (i > 0) await sleep(1100);
          const coords = await geocode(needsGeocode[i].location);
          if (coords && !cancelled) {
            setMapped((prev) => [...prev, { ...needsGeocode[i], coords }]);
          }
        }
        if (!cancelled) setGeocoding(false);
      }

      if (!cancelled) setLoading(false);
    }

    void load();
    return () => { cancelled = true; };
  }, []);

  const defaultCenter: [number, number] = [20, 0];
  const mapCenter: [number, number] =
    mapped.length > 0 ? mapped[0].coords : defaultCenter;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-teal-600/20 border border-teal-500/40 flex items-center justify-center flex-shrink-0">
          <MapIcon className="text-teal-400" size={26} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Community Safety Map</h1>
          <p className="text-slate-400 text-sm">
            {loading
              ? `Loading ${total} report${total !== 1 ? "s" : ""}…`
              : geocoding
              ? `${mapped.length} mapped — resolving remaining locations…`
              : `${mapped.length} report${mapped.length !== 1 ? "s" : ""} on map`}
          </p>
        </div>
      </motion.div>

      {/* Loading */}
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-slate-900/60 border border-purple-500/20 rounded-2xl p-8 flex flex-col items-center gap-4"
        >
          <Loader2 className="text-purple-400 animate-spin" size={36} />
          <p className="text-slate-300 text-sm">Loading community reports…</p>
        </motion.div>
      )}

      {/* Empty */}
      {!loading && total === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-2xl bg-slate-800/60 border border-white/5 flex items-center justify-center mb-4">
            <MapIcon size={32} className="text-slate-600" />
          </div>
          <p className="text-slate-400 font-medium">No community reports yet</p>
          <p className="text-slate-500 text-sm mt-1">
            Submit a risk report with GPS capture and it will appear here instantly.
          </p>
        </div>
      )}

      {/* Map */}
      {!loading && mapped.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl overflow-hidden border border-purple-500/20 shadow-[0_0_30px_rgba(139,92,246,0.06)]"
          style={{ height: "520px" }}
        >
          <MapContainer
            center={mapCenter}
            zoom={mapped.length === 1 ? 14 : 4}
            style={{ height: "100%", width: "100%", background: "#0F172A" }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {mapped.map((report) => {
              const risk = getRisk(report.issueType);
              return (
                <Marker
                  key={report.id}
                  position={report.coords}
                  icon={makeMarkerIcon(risk.color)}
                >
                  <Popup maxWidth={270}>
                    <div
                      style={{
                        background: "#1E293B",
                        border: "1px solid rgba(139,92,246,0.3)",
                        borderRadius: "12px",
                        padding: "14px",
                        minWidth: "210px",
                        color: "white",
                        fontFamily: "inherit",
                      }}
                    >
                      {/* Risk level badge */}
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          fontSize: "11px",
                          fontWeight: 700,
                          padding: "3px 9px",
                          borderRadius: "999px",
                          background: `${risk.color}22`,
                          border: `1px solid ${risk.color}55`,
                          color: risk.labelColor,
                          marginBottom: "10px",
                          letterSpacing: "0.03em",
                        }}
                      >
                        <span>{risk.emoji}</span>
                        <span>{risk.level} Risk</span>
                      </div>

                      {/* Location */}
                      <p
                        style={{
                          fontWeight: 700,
                          fontSize: "13px",
                          color: "white",
                          marginBottom: "5px",
                        }}
                      >
                        {report.location}
                      </p>

                      {/* Issue type */}
                      <div
                        style={{
                          display: "inline-block",
                          fontSize: "11px",
                          padding: "2px 8px",
                          borderRadius: "999px",
                          background: `${risk.color}18`,
                          border: `1px solid ${risk.color}40`,
                          color: risk.color,
                          marginBottom: "8px",
                        }}
                      >
                        {report.issueType}
                      </div>

                      {/* Description */}
                      <p
                        style={{
                          fontSize: "12px",
                          color: "#94A3B8",
                          margin: "0 0 8px",
                          lineHeight: "1.5",
                        }}
                      >
                        {report.description}
                      </p>

                      {/* Date */}
                      <p style={{ fontSize: "11px", color: "#475569", margin: 0 }}>
                        {report.date}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </motion.div>
      )}

      {/* Legend */}
      {!loading && mapped.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-900/60 border border-purple-500/20 rounded-2xl p-5"
        >
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">
            Map Legend
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {RISK_GROUPS.map((group) => (
              <div key={group.level} className="space-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ background: group.color }}
                  />
                  <span
                    className="text-xs font-semibold"
                    style={{ color: group.labelColor }}
                  >
                    {group.emoji} {group.level} Risk
                  </span>
                </div>
                <ul className="space-y-1 pl-5">
                  {group.issues.map((issue) => (
                    <li key={issue} className="text-slate-400 text-xs">
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Geocoding in progress hint */}
      {geocoding && (
        <div className="flex items-center gap-2 text-slate-500 text-xs">
          <Loader2 size={12} className="animate-spin" />
          <span>Resolving older reports without GPS coordinates…</span>
        </div>
      )}
    </div>
  );
}
