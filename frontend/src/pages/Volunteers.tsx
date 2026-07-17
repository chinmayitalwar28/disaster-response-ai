import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Users, MapPin, Plus, Sparkles, CheckCircle2 } from "lucide-react";
import { volunteerApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { Volunteer, VolunteerTask } from "../types";
import { Badge } from "../components/ui/Badge";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { Modal } from "../components/ui/Modal";
import { cn, formatLabel } from "../lib/utils";

export default function Volunteers() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"tasks" | "directory">("tasks");
  const [tasks, setTasks] = useState<VolunteerTask[] | null>(null);
  const [volunteers, setVolunteers] = useState<Volunteer[] | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", description: "", required_skill: "general", location: "" });

  const [matchesFor, setMatchesFor] = useState<VolunteerTask | null>(null);
  const [matches, setMatches] = useState<Volunteer[] | null>(null);

  function reload() {
    volunteerApi.tasks().then(setTasks).catch(() => setTasks([]));
    volunteerApi.list().then(setVolunteers).catch(() => setVolunteers([]));
  }

  useEffect(reload, []);

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    try {
      await volunteerApi.createTask(newTask);
      toast.success("Task posted.");
      setCreateOpen(false);
      setNewTask({ title: "", description: "", required_skill: "general", location: "" });
      reload();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail ?? "Could not create task.");
    }
  }

  async function openMatches(task: VolunteerTask) {
    setMatchesFor(task);
    setMatches(null);
    try {
      setMatches(await volunteerApi.suggestedMatches(task.id));
    } catch {
      setMatches([]);
    }
  }

  async function assign(volunteerId: number) {
    if (!matchesFor) return;
    try {
      await volunteerApi.assignTask(matchesFor.id, volunteerId);
      toast.success("Volunteer assigned.");
      setMatchesFor(null);
      reload();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail ?? "Could not assign volunteer.");
    }
  }

  async function markDone(taskId: number) {
    try {
      await volunteerApi.completeTask(taskId);
      toast.success("Task marked complete.");
      reload();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail ?? "Could not update task.");
    }
  }

  const myTasks = tasks?.filter((t) => user && t.volunteer_id === user.id) ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Volunteer Management</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Skill-matched tasks connecting volunteers to where they're needed.</p>
        </div>
        {user?.role === "admin" && (
          <button onClick={() => setCreateOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Post Task
          </button>
        )}
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { key: "tasks", label: "Open Tasks" },
          { key: "directory", label: "Volunteer Directory" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={cn(
              "border-b-2 px-3 py-2 text-sm font-medium",
              tab === t.key ? "border-brand-600 text-brand-600" : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {user?.role === "volunteer" && myTasks.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">My Assigned Tasks</h2>
          <div className="space-y-2">
            {myTasks.map((t) => (
              <div key={t.id} className="card flex items-center justify-between !p-4">
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-100">{t.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.location}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge value={t.status} />
                  {t.status !== "done" && (
                    <button onClick={() => markDone(t.id)} className="btn-secondary !px-2.5 !py-1.5 text-xs">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark done
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "tasks" &&
        (tasks === null ? (
          <Spinner label="Loading tasks" />
        ) : tasks.length === 0 ? (
          <EmptyState icon={Users} title="No volunteer tasks yet" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {tasks.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="card">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white">{t.title}</h3>
                  <Badge value={t.status} />
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t.description}</p>
                <div className="mt-2 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {t.location || "Unspecified"}
                  </span>
                  <span>Skill: {formatLabel(t.required_skill)}</span>
                </div>
                {user?.role === "admin" && t.status === "open" && (
                  <button onClick={() => openMatches(t)} className="btn-outline mt-3 w-full">
                    <Sparkles className="h-4 w-4" /> Find Volunteer Matches
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        ))}

      {tab === "directory" &&
        (volunteers === null ? (
          <Spinner label="Loading volunteers" />
        ) : volunteers.length === 0 ? (
          <EmptyState icon={Users} title="No volunteers registered yet" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {volunteers.map((v) => (
              <div key={v.id} className="card">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900 dark:text-white">{v.full_name}</h3>
                  <Badge value={v.availability} />
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{v.phone || v.email}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {v.skills.split(",").filter(Boolean).map((s) => (
                    <span key={s} className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
                      {s.trim()}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Post a Volunteer Task">
        <form onSubmit={handleCreateTask} className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input required value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              rows={3}
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              className="input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Required skill</label>
              <input
                value={newTask.required_skill}
                onChange={(e) => setNewTask({ ...newTask, required_skill: e.target.value })}
                className="input"
                placeholder="medical, logistics..."
              />
            </div>
            <div>
              <label className="label">Location</label>
              <input value={newTask.location} onChange={(e) => setNewTask({ ...newTask, location: e.target.value })} className="input" />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">
            Post Task
          </button>
        </form>
      </Modal>

      <Modal open={!!matchesFor} onClose={() => setMatchesFor(null)} title={`Matches for "${matchesFor?.title ?? ""}"`}>
        {matches === null ? (
          <Spinner label="Ranking volunteers" />
        ) : matches.length === 0 ? (
          <EmptyState icon={Users} title="No available volunteers found" />
        ) : (
          <div className="space-y-2">
            {matches.map((v) => (
              <div key={v.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-100">{v.full_name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{v.skills}</p>
                </div>
                <button onClick={() => assign(v.id)} className="btn-primary !px-3 !py-1.5 text-xs">
                  Assign
                </button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
