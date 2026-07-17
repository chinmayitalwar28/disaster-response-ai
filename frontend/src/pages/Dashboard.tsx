import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Siren,
  Users,
  Home,
  HeartPulse,
  CloudRain,
  Wind,
  Thermometer,
  Droplets,
  ArrowRight,
} from "lucide-react";
import { disasterApi, analyticsApi, predictionApi } from "../lib/api";
import type { AnalyticsSummary, Disaster, RiskPrediction } from "../types";
import { StatCard } from "../components/ui/StatCard";
import { Badge } from "../components/ui/Badge";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { formatLabel, severityColors, timeAgo } from "../lib/utils";

const MOCK_WEATHER = [
  { region: "Coastal Delta Region", temp: 31, condition: "Heavy Rain", wind: 42, humidity: 88, icon: CloudRain },
  { region: "Northern Hill District", temp: 24, condition: "Overcast", wind: 18, humidity: 76, icon: Wind },
  { region: "Western Plains", temp: 46, condition: "Extreme Heat", wind: 12, humidity: 22, icon: Thermometer },
  { region: "South Metro District", temp: 29, condition: "Flood Watch", wind: 25, humidity: 91, icon: Droplets },
];

export default function Dashboard() {
  const [disasters, setDisasters] = useState<Disaster[] | null>(null);
  const [stats, setStats] = useState<AnalyticsSummary | null>(null);
  const [risks, setRisks] = useState<RiskPrediction[] | null>(null);

  useEffect(() => {
    disasterApi.list().then(setDisasters).catch(() => setDisasters([]));
    analyticsApi.summary().then(setStats).catch(() => setStats(null));
    predictionApi.list().then(setRisks).catch(() => setRisks([]));
  }, []);

  const topRisks = [...(risks ?? [])].sort((a, b) => b.risk_score - a.risk_score).slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Live Disaster Dashboard</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Real-time overview of active disasters, weather alerts, and AI risk levels.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending SOS Requests" value={stats?.pending_count ?? "—"} icon={Siren} tone="danger" />
        <StatCard label="People Rescued" value={stats?.rescued_count ?? "—"} icon={HeartPulse} tone="safe" />
        <StatCard label="Active Volunteers" value={stats?.total_volunteers ?? "—"} icon={Users} tone="brand" />
        <StatCard
          label="Shelter Occupancy"
          value={stats ? `${stats.shelter_occupancy_rate}%` : "—"}
          icon={Home}
          tone="warning"
          sublabel={stats ? `${stats.total_shelters} shelters active` : undefined}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Active disasters */}
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Active Disasters</h2>
            <Link to="/map" className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
              View on map <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {disasters === null ? (
            <Spinner label="Loading disasters" />
          ) : disasters.length === 0 ? (
            <EmptyState icon={Siren} title="No disasters reported" description="All monitored regions are currently clear." />
          ) : (
            <div className="space-y-3">
              {disasters.map((d, i) => (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="card flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900 dark:text-white">{d.title}</h3>
                      <span className={`badge ${severityColors[d.severity]}`}>{formatLabel(d.severity)}</span>
                      <Badge value={d.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{d.description}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {d.region} · {formatLabel(d.type)} · Affected: {d.affected_population.toLocaleString()} ·{" "}
                      {timeAgo(d.started_at)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Weather + AI risk */}
        <div className="space-y-6">
          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Weather Alerts</h2>
            <div className="space-y-2.5">
              {MOCK_WEATHER.map((w) => (
                <div key={w.region} className="card flex items-center gap-3 !p-3.5">
                  <w.icon className="h-6 w-6 shrink-0 text-brand-500" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{w.region}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {w.condition} · {w.temp}°C · Wind {w.wind} km/h · Humidity {w.humidity}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Top AI Risk Levels</h2>
              <Link to="/predictions" className="text-sm font-medium text-brand-600 hover:underline">
                Full report
              </Link>
            </div>
            {risks === null ? (
              <Spinner label="Loading risk model" />
            ) : (
              <div className="space-y-2">
                {topRisks.map((r, i) => (
                  <div key={`${r.region}-${r.disaster_type}-${i}`} className="card flex items-center justify-between !p-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                        {formatLabel(r.disaster_type)}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{r.region}</p>
                    </div>
                    <span className={`badge shrink-0 ${severityColors[r.risk_level]}`}>{r.risk_score}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
