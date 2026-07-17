import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Home, Phone, MapPin, Utensils, Droplets, Stethoscope, Search } from "lucide-react";
import { shelterApi } from "../lib/api";
import type { Shelter } from "../types";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { MapView } from "../components/map/MapView";
import { cn } from "../lib/utils";

function AvailabilityPill({ ok, label, icon: Icon }: { ok: boolean; label: string; icon: typeof Utensils }) {
  return (
    <span
      className={cn(
        "flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium",
        ok ? "bg-safe-100 text-safe-700 dark:bg-safe-900/30 dark:text-safe-300" : "bg-slate-100 text-slate-400 dark:bg-slate-800"
      )}
    >
      <Icon className="h-3 w-3" /> {label}
    </span>
  );
}

export default function Shelters() {
  const [shelters, setShelters] = useState<Shelter[] | null>(null);
  const [query, setQuery] = useState("");
  const [showMap, setShowMap] = useState(true);

  useEffect(() => {
    shelterApi.list().then(setShelters).catch(() => setShelters([]));
  }, []);

  const filtered = useMemo(() => {
    if (!shelters) return [];
    const q = query.toLowerCase();
    return shelters.filter((s) => s.name.toLowerCase().includes(q) || s.address.toLowerCase().includes(q));
  }, [shelters, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Shelter Finder</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Live capacity, food, water, and medical availability.</p>
        </div>
        <button onClick={() => setShowMap((s) => !s)} className="btn-outline">
          {showMap ? "Hide map" : "Show map"}
        </button>
      </div>

      {showMap && shelters && shelters.length > 0 && <MapView height="380px" shelters={shelters} />}

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by shelter name or address..."
          className="input pl-9"
        />
      </div>

      {shelters === null ? (
        <Spinner label="Loading shelters" />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Home} title="No shelters found" description="Try a different search term." />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s, i) => {
            const pct = s.capacity ? Math.min(100, Math.round((s.occupancy / s.capacity) * 100)) : 0;
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                className="card"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white">{s.name}</h3>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold",
                      pct >= 100
                        ? "bg-danger-100 text-danger-700 dark:bg-danger-900/30 dark:text-danger-300"
                        : pct >= 75
                        ? "bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-300"
                        : "bg-safe-100 text-safe-700 dark:bg-safe-900/30 dark:text-safe-300"
                    )}
                  >
                    {pct}% full
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5 shrink-0" /> {s.address}
                </p>

                <div className="mt-3">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={cn("h-full rounded-full", pct >= 100 ? "bg-danger-500" : pct >= 75 ? "bg-warning-500" : "bg-safe-500")}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {s.occupancy} / {s.capacity} occupants
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <AvailabilityPill ok={s.food_available} label="Food" icon={Utensils} />
                  <AvailabilityPill ok={s.water_available} label="Water" icon={Droplets} />
                  <AvailabilityPill ok={s.medical_available} label="Medical" icon={Stethoscope} />
                </div>

                {s.contact && (
                  <a href={`tel:${s.contact}`} className="mt-3 flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline">
                    <Phone className="h-3.5 w-3.5" /> {s.contact}
                  </a>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
