import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Siren, MapPin, Camera, Mic, Square, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { sosApi } from "../lib/api";
import { queueSOSRequest } from "../lib/offlineQueue";
import { useOffline } from "../context/OfflineContext";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { timeAgo } from "../lib/utils";
import type { SOSRequest } from "../types";

const EMERGENCY_TYPES = [
  { value: "general", label: "General Emergency" },
  { value: "medical", label: "Medical Emergency" },
  { value: "flood", label: "Trapped by Flood" },
  { value: "fire", label: "Fire" },
  { value: "trapped", label: "Trapped / Collapse" },
];

const MY_REFS_KEY = "genrescue_my_sos_refs";

interface TrackedRef {
  ref: string; // server id (as string) or local client_ref if not yet synced
  isLocal: boolean;
}

function loadMyRefs(): TrackedRef[] {
  try {
    return JSON.parse(localStorage.getItem(MY_REFS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveMyRefs(refs: TrackedRef[]) {
  localStorage.setItem(MY_REFS_KEY, JSON.stringify(refs));
}

export default function SOS() {
  const { isOnline, refreshPendingCount, lastResolvedRefs } = useOffline();

  const [emergencyType, setEmergencyType] = useState("general");
  const [message, setMessage] = useState("");
  const [reporterName, setReporterName] = useState("");
  const [address, setAddress] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [recording, setRecording] = useState(false);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [trackedRefs, setTrackedRefs] = useState<TrackedRef[]>(loadMyRefs());
  const [trackedRequests, setTrackedRequests] = useState<Record<string, SOSRequest | "queued">>({});

  // Release the mic stream and any object URL if the user navigates away mid-capture.
  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.stream.getTracks().forEach((t) => t.stop());
        recorder.stop();
      }
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reconcile locally-queued refs once a background sync resolves them to real server records,
  // so "Track My Requests" doesn't show "queued locally" forever after the request has gone out.
  useEffect(() => {
    if (lastResolvedRefs.length === 0) return;
    const byClientRef = new Map(lastResolvedRefs.map((r) => [r.client_ref, r.server_id]));
    const current = loadMyRefs();
    let changed = false;
    const updated = current.map((t) => {
      const serverId = byClientRef.get(t.ref);
      if (t.isLocal && serverId !== undefined) {
        changed = true;
        return { ref: String(serverId), isLocal: false };
      }
      return t;
    });
    if (changed) {
      saveMyRefs(updated);
      setTrackedRefs(updated);
    }
  }, [lastResolvedRefs]);

  function useMyLocation() {
    if (!navigator.geolocation) {
      toast.error("Geolocation isn't available on this device.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
        toast.success("Location captured.");
      },
      () => {
        setLocating(false);
        toast.error("Couldn't get your location. You can still enter an address manually.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = () => {
        setVoiceBlob(new Blob(chunksRef.current, { type: "audio/webm" }));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
    } catch {
      toast.error("Microphone access denied or unavailable.");
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!coords) {
      toast.error("Please capture your location before submitting.");
      return;
    }
    setSubmitting(true);

    let image_url = "";
    let voice_url = "";

    try {
      if (!navigator.onLine) throw new Error("offline");

      if (imageFile) {
        const res = await sosApi.upload(imageFile);
        image_url = res.url;
      }
      if (voiceBlob) {
        const voiceFile = new File([voiceBlob], "voice-note.webm", { type: "audio/webm" });
        const res = await sosApi.upload(voiceFile);
        voice_url = res.url;
      }

      const created = await sosApi.create({
        reporter_name: reporterName || "Anonymous",
        message,
        emergency_type: emergencyType,
        lat: coords.lat,
        lng: coords.lng,
        address,
        image_url,
        voice_url,
      });

      const refs = [...loadMyRefs(), { ref: String(created.id), isLocal: false }];
      saveMyRefs(refs);
      setTrackedRefs(refs);
      toast.success("SOS sent! Rescue teams have been notified.");
      resetForm();
    } catch {
      // Offline, or the request failed to reach the server — queue locally (including the raw
      // photo/voice attachments as Blobs) and sync later once connectivity returns.
      const queued = await queueSOSRequest({
        reporter_name: reporterName || "Anonymous",
        message,
        emergency_type: emergencyType,
        lat: coords.lat,
        lng: coords.lng,
        address,
        image_url,
        voice_url,
        imageBlob: imageFile ?? undefined,
        voiceBlob: voiceBlob ?? undefined,
      });
      const refs = [...loadMyRefs(), { ref: queued.client_ref, isLocal: true }];
      saveMyRefs(refs);
      setTrackedRefs(refs);
      await refreshPendingCount();
      toast("Saved offline — this SOS will send automatically once you're back online.", { icon: "\u{1F4F6}" });
      resetForm();
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setMessage("");
    setAddress("");
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview(null);
    setVoiceBlob(null);
  }

  useEffect(() => {
    async function refreshTracked() {
      const results: Record<string, SOSRequest | "queued"> = {};
      for (const t of trackedRefs) {
        if (t.isLocal) {
          results[t.ref] = "queued";
          continue;
        }
        try {
          results[t.ref] = await sosApi.get(Number(t.ref));
        } catch {
          /* ignore transient errors */
        }
      }
      setTrackedRequests(results);
    }
    if (trackedRefs.length > 0) refreshTracked();
  }, [trackedRefs]);

  function clearTracking() {
    saveMyRefs([]);
    setTrackedRefs([]);
    setTrackedRequests({});
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-danger-100 text-danger-600 dark:bg-danger-900/30">
          <Siren className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Emergency SOS</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isOnline ? "Connected — your request goes out immediately." : "You're offline — this will queue and auto-send when reconnected."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div>
          <label className="label" htmlFor="type">
            Emergency type
          </label>
          <select id="type" value={emergencyType} onChange={(e) => setEmergencyType(e.target.value)} className="input">
            {EMERGENCY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="name">
            Your name (optional)
          </label>
          <input id="name" value={reporterName} onChange={(e) => setReporterName(e.target.value)} className="input" placeholder="Anonymous" />
        </div>

        <div>
          <label className="label" htmlFor="message">
            What's happening?
          </label>
          <textarea
            id="message"
            required
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="input"
            placeholder="Describe your situation — number of people, injuries, immediate hazards..."
          />
        </div>

        <div>
          <span className="label" id="location-label">
            Location
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={useMyLocation} disabled={locating} className="btn-outline">
              {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
              Use my current location
            </button>
            <span aria-live="polite" className="contents">
              {coords && (
                <span className="text-sm text-safe-600 dark:text-safe-400">
                  Captured: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                </span>
              )}
            </span>
          </div>
          <label htmlFor="address" className="sr-only">
            Nearest landmark or address
          </label>
          <input
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="input mt-2"
            placeholder="Nearest landmark or address (optional but helpful)"
            aria-describedby="location-label"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <span className="label">Photo (optional)</span>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-4 text-sm text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
              <Camera className="h-4 w-4" />
              {imageFile ? imageFile.name : "Attach a photo"}
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
            {imagePreview && <img src={imagePreview} alt="Attached preview" className="mt-2 h-28 w-full rounded-lg object-cover" />}
          </div>

          <div>
            <span className="label">Voice note (optional)</span>
            <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-4 text-sm text-slate-500 dark:border-slate-700">
              {!recording ? (
                <button type="button" onClick={startRecording} aria-pressed={false} className="btn-outline">
                  <Mic className="h-4 w-4" /> Start recording
                </button>
              ) : (
                <button type="button" onClick={stopRecording} aria-pressed={true} className="btn-danger">
                  <Square className="h-4 w-4" /> Stop recording
                </button>
              )}
              <span aria-live="polite" className="contents">
                {voiceBlob && !recording && <span className="text-safe-600 dark:text-safe-400">Voice note captured ✓</span>}
              </span>
            </div>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-danger w-full !py-3 text-base">
          {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Siren className="h-5 w-5" />}
          Send SOS Now
        </button>
      </form>

      {/* Tracking */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Track My Requests</h2>
          {trackedRefs.length > 0 && (
            <button onClick={clearTracking} className="flex items-center gap-1 text-sm text-slate-500 hover:text-danger-600 dark:text-slate-400">
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>
        {trackedRefs.length === 0 ? (
          <EmptyState icon={RefreshCw} title="No tracked requests yet" description="Submitted SOS requests will appear here so you can follow their status." />
        ) : (
          <div className="space-y-3">
            {trackedRefs.map((t) => {
              const data = trackedRequests[t.ref];
              return (
                <motion.div key={t.ref} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card !p-4">
                  {data === "queued" || !data ? (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-100">Request queued locally</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Ref: {t.ref}</p>
                      </div>
                      <Badge value="pending" />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-100">
                          SOS #{data.id} — {data.emergency_type}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {timeAgo(data.created_at)} {data.assigned_team && `· Team: ${data.assigned_team}`}
                        </p>
                      </div>
                      <Badge value={data.status} />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
