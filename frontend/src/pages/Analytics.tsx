import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { analyticsApi } from "../lib/api";
import type { AnalyticsSummary } from "../types";
import { StatCard } from "../components/ui/StatCard";
import { Spinner } from "../components/ui/Spinner";
import { formatLabel } from "../lib/utils";
import { Siren, Clock, Home, HandCoins } from "lucide-react";

const PIE_COLORS = ["#dc2626", "#f59e0b", "#2563eb", "#10b981", "#8b5cf6", "#0891b2"];

export default function Analytics() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    analyticsApi.summary().then(setData).catch(() => setData(null));
  }, []);

  if (!data) return <Spinner label="Loading analytics" />;

  const statusData = Object.entries(data.sos_by_status).map(([name, value]) => ({ name: formatLabel(name), value }));
  const disasterTypeData = Object.entries(data.disasters_by_type).map(([name, value]) => ({ name: formatLabel(name), value }));
  const resourceData = Object.entries(data.resource_usage).map(([name, value]) => ({ name: formatLabel(name), value }));

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Rescue requests, disaster trends, response time, and resource usage.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total SOS Requests" value={data.total_sos_requests} icon={Siren} tone="danger" />
        <StatCard label="Avg Response Time" value={`${data.avg_response_time_minutes}m`} icon={Clock} tone="warning" />
        <StatCard label="Shelter Occupancy" value={`${data.shelter_occupancy_rate}%`} icon={Home} tone="brand" />
        <StatCard label="Donations Value" value={`$${data.total_donations_value.toLocaleString()}`} icon={HandCoins} tone="safe" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">SOS Requests — Last 7 Days</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data.sos_by_day}>
              <defs>
                <linearGradient id="sosGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#dc2626" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#dc2626" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 13 }} />
              <Area type="monotone" dataKey="count" stroke="#dc2626" fill="url(#sosGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Avg Response Time Trend (minutes)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data.response_time_trend}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 13 }} />
              <Line type="monotone" dataKey="avg_minutes" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">SOS Requests by Status</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => e.name}>
                {statusData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 13 }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Disasters by Type</h2>
          {disasterTypeData.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">No disaster data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={disasterTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => e.name}>
                  {disasterTypeData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 13 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card lg:col-span-2">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Resource Usage</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={resourceData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 13 }} />
              <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
