import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldAlert,
  MapPinned,
  Bot,
  Home as HomeIcon,
  Users,
  HandCoins,
  UserSearch,
  ScanEye,
  LineChart,
  Gauge,
  Backpack,
  WifiOff,
  ArrowRight,
  Siren,
} from "lucide-react";
import { disasterApi, analyticsApi } from "../lib/api";
import type { AnalyticsSummary, Disaster } from "../types";
import { formatLabel, severityColors } from "../lib/utils";

const FEATURES = [
  { icon: Bot, title: "AI Guidance Chatbot", desc: "Multilingual first-aid and disaster-prep advice, available 24/7 from any page." },
  { icon: MapPinned, title: "Live Disaster Map", desc: "See disasters, shelters, hospitals, blocked roads, and evacuation routes in real time." },
  { icon: Siren, title: "One-Tap SOS", desc: "Send your location, a message, a photo, or a voice note to rescue teams instantly." },
  { icon: HomeIcon, title: "Shelter Finder", desc: "Find nearby shelters with live capacity, food, water, and medical availability." },
  { icon: Users, title: "Volunteer Matching", desc: "Skill-based task assignment connects volunteers to where they're needed most." },
  { icon: HandCoins, title: "Transparent Donations", desc: "Track food, clothing, medicine, and money donations from pledge to delivery." },
  { icon: UserSearch, title: "Missing Person Search", desc: "Report missing persons and get AI-assisted photo matching against found reports." },
  { icon: ScanEye, title: "AI Image Analysis", desc: "Upload a photo to automatically detect floods, fires, damage, or injured people." },
  { icon: LineChart, title: "Risk Predictions", desc: "AI-driven flood, cyclone, wildfire, landslide, and heatwave risk forecasts by region." },
  { icon: Gauge, title: "Admin Command Center", desc: "Government dashboards to allocate teams, manage shelters, and track incidents." },
  { icon: Backpack, title: "Emergency Kit Generator", desc: "Personalized preparedness checklists based on your household and local risks." },
  { icon: WifiOff, title: "Offline-First SOS", desc: "Emergency requests queue on-device and auto-sync the moment you're back online." },
];

export default function Landing() {
  const [disasters, setDisasters] = useState<Disaster[]>([]);
  const [stats, setStats] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    disasterApi.list("active").then(setDisasters).catch(() => setDisasters([]));
    analyticsApi.summary().then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-brand-950 to-slate-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(220,38,38,0.25),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-danger-500/40 bg-danger-500/10 px-3 py-1 text-xs font-semibold text-danger-300">
              <ShieldAlert className="h-3.5 w-3.5" /> National Disaster Response Hackathon Build
            </span>
            <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
              Faster rescues. Smarter response.{" "}
              <span className="bg-gradient-to-r from-danger-400 to-orange-300 bg-clip-text text-transparent">
                One AI-powered platform.
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-slate-300">
              GenRescue AI connects citizens, volunteers, and government agencies during disasters — with live
              alerts, AI risk prediction, instant SOS dispatch, and coordinated relief, all in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/sos" className="btn-danger animate-pulse-ring !px-6 !py-3 text-base">
                <Siren className="h-5 w-5" /> Report Emergency (SOS)
              </Link>
              <Link to="/register" className="btn-primary !px-6 !py-3 text-base">
                Get Started <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/dashboard" className="btn-outline !border-white/30 !px-6 !py-3 !text-white text-base hover:!bg-white/10">
                View Live Dashboard
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live emergency alerts ticker */}
      <div className="border-y border-danger-800 bg-danger-950 py-2.5 text-danger-100">
        <div className="flex items-center gap-3 px-4">
          <span className="flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-danger-300">
            <ShieldAlert className="h-4 w-4" /> Live Alerts
          </span>
          <div className="overflow-hidden">
            {disasters.length === 0 ? (
              <span className="text-sm text-danger-200">No active disaster alerts right now.</span>
            ) : disasters.length < 3 ? (
              // Too few items to loop smoothly — show them statically instead of animating.
              <div className="flex flex-wrap gap-6 text-sm">
                {disasters.map((d) => (
                  <span key={d.id} className="flex items-center gap-2">
                    <span className={`badge ${severityColors[d.severity]}`}>{formatLabel(d.severity)}</span>
                    {d.title} — {d.region}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex animate-marquee gap-10 whitespace-nowrap text-sm">
                {[...disasters, ...disasters].map((d, i) => (
                  <span key={i} className="flex items-center gap-2">
                    <span className={`badge ${severityColors[d.severity]}`}>{formatLabel(d.severity)}</span>
                    {d.title} — {d.region}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Impact stats */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "SOS Requests Handled", value: stats?.total_sos_requests ?? "—" },
            { label: "People Rescued", value: stats?.rescued_count ?? "—" },
            { label: "Registered Volunteers", value: stats?.total_volunteers ?? "—" },
            { label: "Active Shelters", value: stats?.total_shelters ?? "—" },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="card text-center"
            >
              <p className="text-3xl font-extrabold text-brand-600 dark:text-brand-400">{s.value}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-100 py-16 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Everything a disaster response needs</h2>
            <p className="mt-3 text-slate-500 dark:text-slate-400">
              Built for citizens in danger, volunteers on the ground, and administrators coordinating the response.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: (i % 3) * 0.08 }}
                className="card"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                  <f.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-semibold text-slate-900 dark:text-white">{f.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl bg-gradient-to-r from-brand-700 to-brand-600 px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-3xl font-bold">Join the response network today</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            Whether you want to request help, volunteer your skills, or coordinate relief efforts — there's a role
            for you.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="btn bg-white text-brand-700 hover:bg-brand-50 !px-6 !py-3 text-base">
              Sign up as Citizen or Volunteer
            </Link>
            <Link to="/login" className="btn border border-white/40 text-white hover:bg-white/10 !px-6 !py-3 text-base">
              Government / Admin Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
