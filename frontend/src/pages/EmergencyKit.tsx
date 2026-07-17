import { useState } from "react";
import { motion } from "framer-motion";
import { Backpack, Printer, Droplets, UtensilsCrossed, Stethoscope, FileText, Wrench, Radio } from "lucide-react";
import { cn } from "../lib/utils";

const DISASTER_OPTIONS = [
  { value: "flood", label: "Flood" },
  { value: "fire", label: "Fire" },
  { value: "earthquake", label: "Earthquake" },
  { value: "cyclone", label: "Cyclone" },
  { value: "wildfire", label: "Wildfire" },
  { value: "landslide", label: "Landslide" },
  { value: "heatwave", label: "Heatwave" },
];

const DISASTER_ITEMS: Record<string, string[]> = {
  flood: ["Life jackets or flotation aids", "Waterproof bags for documents", "Water purification tablets", "Rubber boots"],
  fire: ["N95 or smoke masks", "Fire extinguisher (small, portable)", "Fire escape ladder (if multi-story)", "Non-flammable blanket"],
  earthquake: ["Sturdy shoes kept by the bed", "Whistle to signal for help", "Wrench/pliers to shut off utilities", "Heavy-duty gloves"],
  cyclone: ["Battery-powered radio", "Duct tape and plastic sheeting", "Extra batteries", "Sandbags (if applicable)"],
  wildfire: ["N95 masks (smoke)", "Goggles", "Fire-resistant clothing", "Portable air purifier (if evacuating short distance)"],
  landslide: ["Sturdy footwear", "Whistle", "Rope (10m)", "Hard hat / helmet"],
  heatwave: ["Extra drinking water", "Electrolyte / ORS packets", "Battery-powered fan", "Light, breathable clothing"],
};

const CATEGORY_ICONS = {
  Water: Droplets,
  Food: UtensilsCrossed,
  Medical: Stethoscope,
  Documents: FileText,
  Tools: Wrench,
  Communication: Radio,
} as const;

interface ChecklistItem {
  category: keyof typeof CATEGORY_ICONS | "Disaster-Specific" | "Special Needs";
  label: string;
}

export default function EmergencyKit() {
  const [selectedDisasters, setSelectedDisasters] = useState<string[]>(["flood"]);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [pets, setPets] = useState(0);
  const [elderlyOrMedical, setElderlyOrMedical] = useState(false);
  const [days, setDays] = useState(3);
  const [checklist, setChecklist] = useState<ChecklistItem[] | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());

  function toggleDisaster(value: string) {
    setSelectedDisasters((prev) => (prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value]));
  }

  function generate() {
    const totalPeople = adults + children + infants;
    const waterLiters = totalPeople * 3 * days;
    const items: ChecklistItem[] = [
      { category: "Water", label: `${waterLiters} liters of drinking water (${days} days, ${totalPeople} people)` },
      { category: "Water", label: "Water purification tablets or filter" },
      { category: "Food", label: `Non-perishable food for ${totalPeople} people, ${days} days (canned goods, energy bars, dry rations)` },
      { category: "Food", label: "Manual can opener" },
      { category: "Medical", label: "First-aid kit (bandages, antiseptic, gauze, tape)" },
      { category: "Medical", label: "Prescription medications (7+ day supply)" },
      { category: "Medical", label: "Pain relievers and fever reducers" },
      { category: "Documents", label: "Copies of ID, insurance, and medical records in a waterproof bag" },
      { category: "Documents", label: "Emergency contact list (printed)" },
      { category: "Documents", label: "Cash in small denominations" },
      { category: "Tools", label: "Flashlight with extra batteries" },
      { category: "Tools", label: "Multi-tool or basic tool kit" },
      { category: "Tools", label: "Portable phone charger / power bank" },
      { category: "Communication", label: "Fully charged power bank and charging cables" },
      { category: "Communication", label: "Emergency whistle" },
    ];

    if (children > 0) items.push({ category: "Special Needs", label: `Comfort items and activities for ${children} child(ren)` });
    if (infants > 0) {
      items.push({ category: "Special Needs", label: `Diapers and formula for ${infants} infant(s), ${days}-day supply` });
      items.push({ category: "Special Needs", label: "Baby wipes and a change of clothes" });
    }
    if (pets > 0) {
      items.push({ category: "Special Needs", label: `Pet food and water for ${pets} pet(s), ${days}-day supply` });
      items.push({ category: "Special Needs", label: "Pet carrier, leash, and vaccination records" });
    }
    if (elderlyOrMedical) {
      items.push({ category: "Special Needs", label: "Mobility aids (cane, walker, wheelchair) and spare batteries for devices" });
      items.push({ category: "Special Needs", label: "Extra supply of critical medications and a list of dosages" });
    }

    for (const d of selectedDisasters) {
      for (const label of DISASTER_ITEMS[d] ?? []) {
        items.push({ category: "Disaster-Specific", label: `[${d}] ${label}` });
      }
    }

    setChecklist(items);
    setChecked(new Set());
  }

  function toggleCheck(label: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }

  const grouped = checklist?.reduce<Record<string, ChecklistItem[]>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Emergency Kit Generator</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">A personalized preparedness checklist based on your household and local risks.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card space-y-4 lg:col-span-1">
          <div>
            <span className="label">Disasters you're preparing for</span>
            <div className="grid grid-cols-2 gap-1.5">
              {DISASTER_OPTIONS.map((d) => (
                <button
                  key={d.value}
                  onClick={() => toggleDisaster(d.value)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-xs font-medium",
                    selectedDisasters.includes(d.value)
                      ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300"
                      : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Adults</label>
              <input type="number" min={0} value={adults} onChange={(e) => setAdults(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Children</label>
              <input type="number" min={0} value={children} onChange={(e) => setChildren(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Infants</label>
              <input type="number" min={0} value={infants} onChange={(e) => setInfants(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Pets</label>
              <input type="number" min={0} value={pets} onChange={(e) => setPets(Number(e.target.value))} className="input" />
            </div>
          </div>

          <div>
            <label className="label">Self-sufficiency duration</label>
            <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="input">
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={elderlyOrMedical} onChange={(e) => setElderlyOrMedical(e.target.checked)} className="accent-brand-600" />
            Household includes elderly or ongoing medical needs
          </label>

          <button onClick={generate} className="btn-primary w-full">
            <Backpack className="h-4 w-4" /> Generate My Kit
          </button>
        </div>

        <div className="space-y-4 lg:col-span-2">
          {!checklist ? (
            <div className="card flex h-full min-h-[20rem] items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400">
              Fill in your household details and generate a personalized checklist.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {checked.size} / {checklist.length} items packed
                </p>
                <button onClick={() => window.print()} className="btn-outline !px-3 !py-1.5 text-xs">
                  <Printer className="h-3.5 w-3.5" /> Print / Save
                </button>
              </div>
              {Object.entries(grouped ?? {}).map(([category, items], gi) => {
                const Icon = (CATEGORY_ICONS as any)[category] ?? Backpack;
                return (
                  <motion.div key={category} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: gi * 0.04 }} className="card">
                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                      <Icon className="h-4 w-4 text-brand-500" /> {category}
                    </h3>
                    <ul className="space-y-1.5">
                      {items.map((item) => (
                        <li key={item.label}>
                          <label className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                            <input
                              type="checkbox"
                              checked={checked.has(item.label)}
                              onChange={() => toggleCheck(item.label)}
                              className="mt-0.5 accent-brand-600"
                            />
                            <span className={checked.has(item.label) ? "line-through text-slate-500 dark:text-slate-400" : ""}>{item.label}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
