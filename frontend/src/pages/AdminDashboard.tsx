import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Siren, Users, Home, ShieldCheck, ArrowRight, Truck } from "lucide-react";
import { adminApi, disasterApi, shelterApi, sosApi } from "../lib/api";
import type { RescueTeam, SOSRequest, Shelter } from "../types";
import { StatCard } from "../components/ui/StatCard";
import { Badge } from "../components/ui/Badge";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { Modal } from "../components/ui/Modal";
import { timeAgo } from "../lib/utils";

export default function AdminDashboard() {
  const [overview, setOverview] = useState<any>(null);
  const [pendingSos, setPendingSos] = useState<SOSRequest[] | null>(null);
  const [teams, setTeams] = useState<RescueTeam[] | null>(null);
  const [shelters, setShelters] = useState<Shelter[] | null>(null);
  const [allocatingFor, setAllocatingFor] = useState<SOSRequest | null>(null);

  function reload() {
    adminApi.overview().then(setOverview).catch(() => setOverview(null));
    sosApi.list("pending").then(setPendingSos).catch(() => setPendingSos([]));
    disasterApi.rescueTeams().then(setTeams).catch(() => setTeams([]));
    shelterApi.list().then(setShelters).catch(() => setShelters([]));
  }
  useEffect(reload, []);

  async function allocate(teamId: number) {
    if (!allocatingFor) return;
    try {
      await adminApi.allocateTeam(allocatingFor.id, teamId);
      toast.success("Team dispatched.");
      setAllocatingFor(null);
      reload();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail ?? "Could not allocate team.");
    }
  }

  async function release(teamId: number) {
    try {
      await adminApi.releaseTeam(teamId);
      toast.success("Team released and marked available.");
      reload();
    } catch {
      toast.error("Could not release team.");
    }
  }

  async function toggleShelterField(shelter: Shelter, field: "food_available" | "water_available" | "medical_available") {
    try {
      const updated = await shelterApi.update(shelter.id, { [field]: !shelter[field] });
      setShelters((prev) => prev?.map((s) => (s.id === shelter.id ? updated : s)) ?? null);
    } catch {
      toast.error("Could not update shelter.");
    }
  }

  const availableTeams = teams?.filter((t) => t.status === "available") ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Government / Admin Command Center</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Monitor incidents, allocate rescue teams, and manage shelters.</p>
      </div>

      {overview && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Active Disasters" value={overview.active_disasters} icon={Siren} tone="danger" />
          <StatCard label="Pending SOS" value={overview.pending_sos} icon={Siren} tone="warning" />
          <StatCard label="Available Teams" value={overview.available_teams} icon={ShieldCheck} tone="safe" />
          <StatCard label="Registered Volunteers" value={overview.registered_volunteers} icon={Users} tone="brand" />
        </div>
      )}

      <div className="flex justify-end">
        <Link to="/analytics" className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
          View full analytics <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pending SOS + allocation */}
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Pending SOS Requests</h2>
          {pendingSos === null ? (
            <Spinner label="Loading requests" />
          ) : pendingSos.length === 0 ? (
            <EmptyState icon={Siren} title="No pending SOS requests" description="Everything currently reported has been actioned." />
          ) : (
            <div className="space-y-2.5">
              {pendingSos.map((s) => (
                <div key={s.id} className="card flex items-center justify-between !p-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-800 dark:text-slate-100">
                      SOS #{s.id} — {s.emergency_type} <Badge value={s.priority} />
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {s.message || "No message"} · {timeAgo(s.created_at)}
                    </p>
                  </div>
                  <button onClick={() => setAllocatingFor(s)} className="btn-primary shrink-0 !px-3 !py-1.5 text-xs">
                    <Truck className="h-3.5 w-3.5" /> Allocate
                  </button>
                </div>
              ))}
            </div>
          )}

          <h2 className="mb-3 mt-8 text-lg font-semibold text-slate-900 dark:text-white">Rescue Teams</h2>
          {teams === null ? (
            <Spinner label="Loading teams" />
          ) : (
            <div className="space-y-2.5">
              {teams.map((t) => (
                <div key={t.id} className="card flex items-center justify-between !p-4">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">{t.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.type} team · {t.members_count} members {t.assigned_sos_id && `· SOS #${t.assigned_sos_id}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge value={t.status} />
                    {t.status === "deployed" && (
                      <button onClick={() => release(t.id)} className="btn-secondary !px-2.5 !py-1.5 text-xs">
                        Release
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Shelter management */}
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Shelter Management</h2>
          {shelters === null ? (
            <Spinner label="Loading shelters" />
          ) : (
            <div className="space-y-2.5">
              {shelters.map((s) => (
                <div key={s.id} className="card !p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-slate-800 dark:text-slate-100">{s.name}</p>
                    <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Home className="h-3.5 w-3.5" /> {s.occupancy}/{s.capacity}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {(["food_available", "water_available", "medical_available"] as const).map((field) => (
                      <button
                        key={field}
                        onClick={() => toggleShelterField(s, field)}
                        aria-pressed={!!s[field]}
                        className={
                          s[field]
                            ? "rounded-full bg-safe-100 px-2.5 py-1 font-medium text-safe-700 dark:bg-safe-900/30 dark:text-safe-300"
                            : "rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                        }
                      >
                        {field.replace("_available", "")}: {s[field] ? "Available" : "Out"}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal open={!!allocatingFor} onClose={() => setAllocatingFor(null)} title={`Allocate a team to SOS #${allocatingFor?.id ?? ""}`}>
        {availableTeams.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="No available rescue teams" description="All teams are currently deployed." />
        ) : (
          <div className="space-y-2">
            {availableTeams.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-100">{t.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.type} team · {t.members_count} members
                  </p>
                </div>
                <button onClick={() => allocate(t.id)} className="btn-primary !px-3 !py-1.5 text-xs">
                  Dispatch
                </button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
