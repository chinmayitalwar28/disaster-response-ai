import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { UserSearch, Upload, ScanFace, Loader2, CheckCircle2 } from "lucide-react";
import { missingPersonApi, sosApi } from "../lib/api";
import type { FaceMatchResult, MissingPerson } from "../types";
import { Badge } from "../components/ui/Badge";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { cn, timeAgo } from "../lib/utils";

export default function MissingPersons() {
  const [tab, setTab] = useState<"list" | "report" | "match">("list");
  const [people, setPeople] = useState<MissingPerson[] | null>(null);

  const [form, setForm] = useState({ name: "", age: "", gender: "", last_seen_location: "", description: "" });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [matchFile, setMatchFile] = useState<File | null>(null);
  const [matchPreview, setMatchPreview] = useState<string | null>(null);
  const [matching, setMatching] = useState(false);
  const [matchResults, setMatchResults] = useState<FaceMatchResult[] | null>(null);

  function reload() {
    missingPersonApi.list().then(setPeople).catch(() => setPeople([]));
  }
  useEffect(reload, []);

  // Revoke both preview object URLs when the component unmounts.
  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      if (matchPreview) URL.revokeObjectURL(matchPreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(f);
    setPhotoPreview(URL.createObjectURL(f));
  }

  function handleMatchFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (matchPreview) URL.revokeObjectURL(matchPreview);
    setMatchFile(f);
    setMatchPreview(URL.createObjectURL(f));
  }

  async function handleReport(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      let photo_url = "";
      if (photoFile) {
        const res = await sosApi.upload(photoFile);
        photo_url = res.url;
      }
      await missingPersonApi.create({ ...form, age: Number(form.age) || 0, photo_url });
      toast.success("Report submitted. We'll help spread the word.");
      setForm({ name: "", age: "", gender: "", last_seen_location: "", description: "" });
      setPhotoFile(null);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoPreview(null);
      setTab("list");
      reload();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail ?? "Could not submit report.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMatch(e: React.FormEvent) {
    e.preventDefault();
    if (!matchFile) return;
    setMatching(true);
    setMatchResults(null);
    try {
      setMatchResults(await missingPersonApi.matchFace(matchFile));
    } catch {
      toast.error("Face matching failed. Please try again.");
    } finally {
      setMatching(false);
    }
  }

  async function markFound(id: number) {
    try {
      await missingPersonApi.markFound(id);
      toast.success("Marked as found.");
      reload();
    } catch {
      toast.error("Could not update status.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Missing Person Portal</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Report missing persons and use AI-assisted photo matching to help reunite families.</p>
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { key: "list", label: "Reports" },
          { key: "report", label: "Report Missing Person" },
          { key: "match", label: "AI Face Match" },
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

      {tab === "list" &&
        (people === null ? (
          <Spinner label="Loading reports" />
        ) : people.length === 0 ? (
          <EmptyState icon={UserSearch} title="No reports yet" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="card">
                <div className="flex gap-3">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                    {p.photo_url ? (
                      <img src={p.photo_url} alt={p.name} className="h-full w-full object-cover" />
                    ) : (
                      <UserSearch className="h-6 w-6 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-semibold text-slate-900 dark:text-white">{p.name}</h3>
                      <Badge value={p.status} />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {p.age > 0 && `${p.age} yrs · `}
                      {p.gender}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Last seen: {p.last_seen_location || "Unknown"}</p>
                {p.description && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.description}</p>}
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{timeAgo(p.created_at)}</p>
                {p.status === "missing" && (
                  <button onClick={() => markFound(p.id)} className="btn-secondary mt-3 w-full !py-1.5 text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark as Found
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        ))}

      {tab === "report" && (
        <form onSubmit={handleReport} className="card mx-auto max-w-lg space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Full name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">Age</label>
              <input type="number" min={0} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Gender</label>
            <input value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Last seen location</label>
            <input
              required
              value={form.last_seen_location}
              onChange={(e) => setForm({ ...form, last_seen_location: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input"
              placeholder="Clothing, distinguishing features, circumstances..."
            />
          </div>
          <div>
            <label className="label">Photo</label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-4 text-sm text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
              <Upload className="h-4 w-4" />
              {photoFile ? photoFile.name : "Upload a photo"}
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
            {photoPreview && <img src={photoPreview} alt="Preview" className="mt-2 h-32 w-full rounded-lg object-cover" />}
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit Report
          </button>
        </form>
      )}

      {tab === "match" && (
        <div className="mx-auto max-w-lg space-y-4">
          <form onSubmit={handleMatch} className="card space-y-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Upload a photo of someone you've found or seen — we'll compare it against missing person reports using AI face matching.
            </p>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-4 text-sm text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
              <ScanFace className="h-4 w-4" />
              {matchFile ? matchFile.name : "Upload a photo to match"}
              <input type="file" accept="image/*" className="hidden" onChange={handleMatchFileChange} />
            </label>
            {matchPreview && <img src={matchPreview} alt="Preview" className="h-32 w-full rounded-lg object-cover" />}
            <button type="submit" disabled={!matchFile || matching} className="btn-primary w-full">
              {matching ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanFace className="h-4 w-4" />}
              Run AI Face Match
            </button>
          </form>

          {matchResults && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-500">Potential matches</h3>
              {matchResults.length === 0 ? (
                <EmptyState icon={ScanFace} title="No candidates to compare against" description="There are no active missing-person reports yet." />
              ) : (
                matchResults.map((m) => (
                  <div key={m.id} className="card flex items-center justify-between !p-3.5">
                    <span className="font-medium text-slate-800 dark:text-slate-100">{m.name}</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-1 text-xs font-semibold",
                        m.similarity > 80
                          ? "bg-safe-100 text-safe-700 dark:bg-safe-900/30 dark:text-safe-300"
                          : "bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-300"
                      )}
                    >
                      {m.similarity}% match
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
