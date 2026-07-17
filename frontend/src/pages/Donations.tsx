import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { HandCoins, Utensils, Shirt, Pill, DollarSign, Loader2 } from "lucide-react";
import { donationApi } from "../lib/api";
import type { Donation, DonationType } from "../types";
import { Badge } from "../components/ui/Badge";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { cn, timeAgo } from "../lib/utils";

const TYPES: { value: DonationType; label: string; icon: typeof Utensils }[] = [
  { value: "food", label: "Food", icon: Utensils },
  { value: "clothes", label: "Clothes", icon: Shirt },
  { value: "medicine", label: "Medicine", icon: Pill },
  { value: "money", label: "Money", icon: DollarSign },
];

export default function Donations() {
  const [donations, setDonations] = useState<Donation[] | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [type, setType] = useState<DonationType>("food");
  const [donorName, setDonorName] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [amount, setAmount] = useState("");
  const [destination, setDestination] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function reload() {
    donationApi.list().then(setDonations).catch(() => setDonations([]));
    donationApi.summary().then(setSummary).catch(() => setSummary(null));
  }
  useEffect(reload, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await donationApi.create({
        donor_name: donorName || "Anonymous",
        type,
        description,
        quantity: type === "money" ? `$${amount}` : quantity,
        amount: type === "money" ? Number(amount) || 0 : 0,
        destination,
      });
      toast.success("Thank you for your donation pledge!");
      setDonorName("");
      setDescription("");
      setQuantity("");
      setAmount("");
      setDestination("");
      reload();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail ?? "Could not submit donation.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Donation Portal</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Donate food, clothes, medicine, or money — every donation is tracked end to end.</p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="card text-center">
            <p className="text-2xl font-bold text-brand-600 dark:text-brand-400">{summary.total_donations}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Donations</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-safe-600 dark:text-safe-400">${summary.total_money.toLocaleString()}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Monetary Raised</p>
          </div>
          {TYPES.filter((t) => t.value !== "money").map((t) => (
            <div key={t.value} className="card text-center">
              <p className="text-2xl font-bold text-slate-800 dark:text-white">{summary.by_type[t.value]?.count ?? 0}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.label} Donations</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Donation form */}
        <form onSubmit={handleSubmit} className="card space-y-4">
          <h2 className="font-semibold text-slate-900 dark:text-white">Make a Donation Pledge</h2>
          <div className="grid grid-cols-4 gap-2">
            {TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setType(t.value)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg border p-3 text-xs font-medium",
                  type === t.value
                    ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300"
                    : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                )}
              >
                <t.icon className="h-5 w-5" /> {t.label}
              </button>
            ))}
          </div>

          <div>
            <label className="label">Your name (optional)</label>
            <input value={donorName} onChange={(e) => setDonorName(e.target.value)} className="input" placeholder="Anonymous" />
          </div>

          {type === "money" ? (
            <div>
              <label className="label">Amount (USD)</label>
              <input type="number" min={1} required value={amount} onChange={(e) => setAmount(e.target.value)} className="input" placeholder="50" />
            </div>
          ) : (
            <div>
              <label className="label">Quantity</label>
              <input required value={quantity} onChange={(e) => setQuantity(e.target.value)} className="input" placeholder="e.g. 20 kg rice, 50 blankets" />
            </div>
          )}

          <div>
            <label className="label">Description (optional)</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} className="input" />
          </div>

          <div>
            <label className="label">Preferred destination (optional)</label>
            <input value={destination} onChange={(e) => setDestination(e.target.value)} className="input" placeholder="e.g. a specific shelter" />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <HandCoins className="h-4 w-4" />}
            Submit Donation
          </button>
        </form>

        {/* Transparency tracker */}
        <div>
          <h2 className="mb-3 font-semibold text-slate-900 dark:text-white">Transparency Tracker</h2>
          {donations === null ? (
            <Spinner label="Loading donations" />
          ) : donations.length === 0 ? (
            <EmptyState icon={HandCoins} title="No donations recorded yet" />
          ) : (
            <div className="thin-scrollbar max-h-[32rem] space-y-2.5 overflow-y-auto pr-1">
              {donations.map((d, i) => (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className="card flex items-center justify-between !p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                      {d.donor_name} · {d.type === "money" ? `$${d.amount.toLocaleString()}` : d.quantity}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {d.destination || "General fund"} · {timeAgo(d.created_at)}
                    </p>
                  </div>
                  <Badge value={d.status} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
