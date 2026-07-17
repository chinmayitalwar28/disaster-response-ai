import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { ScanEye, Upload, Loader2, AlertTriangle } from "lucide-react";
import { imageAnalysisApi } from "../lib/api";
import type { ImageAnalysisResult } from "../types";
import { cn, formatLabel } from "../lib/utils";

const LABEL_TONE: Record<string, string> = {
  flood: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  fire: "bg-danger-100 text-danger-700 dark:bg-danger-900/30 dark:text-danger-300",
  damaged_building: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  blocked_road: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  injured_person: "bg-danger-100 text-danger-700 dark:bg-danger-900/30 dark:text-danger-300",
  normal_scene: "bg-safe-100 text-safe-700 dark:bg-safe-900/30 dark:text-safe-300",
};

export default function ImageAnalysis() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ImageAnalysisResult | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  }

  async function analyze() {
    if (!file) return;
    setAnalyzing(true);
    try {
      setResult(await imageAnalysisApi.analyze(file));
    } catch {
      toast.error("Image analysis failed. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">AI Image Analysis</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Upload a disaster-scene photo to automatically detect floods, fires, damaged buildings, blocked roads, or
          injured people.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="card">
          <label className="flex h-56 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 text-sm text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
            {preview ? (
              <img src={preview} alt="Uploaded scene" className="h-full w-full rounded-lg object-cover" />
            ) : (
              <>
                <Upload className="h-8 w-8" />
                Click to upload a photo
              </>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>
          <button onClick={analyze} disabled={!file || analyzing} className="btn-primary mt-4 w-full">
            {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanEye className="h-4 w-4" />}
            Analyze Image
          </button>
        </div>

        <div>
          {analyzing ? (
            <div className="card flex h-full items-center justify-center text-slate-500 dark:text-slate-400">Running AI classification...</div>
          ) : result ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card space-y-4">
              <div className="flex items-center justify-between">
                <span className={cn("badge text-sm", LABEL_TONE[result.label] ?? "bg-slate-100 text-slate-700")}>
                  {formatLabel(result.label)}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">{Math.round(result.confidence * 100)}% confidence</span>
              </div>

              {result.label !== "normal_scene" && (
                <div className="flex items-start gap-2 rounded-lg bg-warning-50 p-3 text-sm text-warning-800 dark:bg-warning-900/20 dark:text-warning-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  {result.guidance}
                </div>
              )}

              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Classification breakdown</p>
                <div className="space-y-1.5">
                  {Object.entries(result.all_scores)
                    .sort((a, b) => b[1] - a[1])
                    .map(([label, score]) => (
                      <div key={label}>
                        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span>{formatLabel(label)}</span>
                          <span>{Math.round(score * 100)}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div className="h-full rounded-full bg-brand-500" style={{ width: `${score * 100}%` }} />
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="card flex h-full items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400">
              Upload and analyze a photo to see AI classification results here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
