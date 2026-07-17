import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldAlert, Loader2, UserCircle2, HeartHandshake, Landmark } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { cn } from "../lib/utils";
import type { Role } from "../types";

const ROLES: { value: Role; label: string; desc: string; icon: typeof UserCircle2 }[] = [
  { value: "citizen", label: "Citizen", desc: "Request help, find shelters, get preparedness guidance.", icon: UserCircle2 },
  { value: "volunteer", label: "Volunteer", desc: "Take on rescue, relief, and logistics tasks near you.", icon: HeartHandshake },
  { value: "admin", label: "Government / Admin", desc: "Coordinate incidents, teams, and shelters.", icon: Landmark },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("citizen");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [skills, setSkills] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register({ full_name: fullName, email, password, role, phone, skills });
      toast.success(`Account created — welcome, ${user.full_name.split(" ")[0]}!`);
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg flex-col justify-center px-4 py-12">
      <div className="mb-6 flex flex-col items-center text-center">
        <ShieldAlert className="h-9 w-9 text-danger-600" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">Create your account</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose the role that fits how you'll help.</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        {error && (
          <p role="alert" className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700 dark:bg-danger-900/30 dark:text-danger-300">
            {error}
          </p>
        )}

        <div>
          <span className="label">I am a...</span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ROLES.map((r) => (
              <button
                type="button"
                key={r.value}
                onClick={() => setRole(r.value)}
                className={cn(
                  "rounded-xl border p-3 text-left transition-colors",
                  role === r.value
                    ? "border-brand-500 bg-brand-50 dark:bg-brand-900/20"
                    : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                )}
              >
                <r.icon className={cn("h-5 w-5", role === r.value ? "text-brand-600" : "text-slate-400")} />
                <p className="mt-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100">{r.label}</p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{r.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="fullName" className="label">
            Full name
          </label>
          <input id="fullName" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="input" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="phone" className="label">
              Phone
            </label>
            <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" placeholder="+91-..." />
          </div>
        </div>
        {role === "volunteer" && (
          <div>
            <label htmlFor="skills" className="label">
              Skills (comma-separated)
            </label>
            <input
              id="skills"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="input"
              placeholder="medical, first-aid, driving, swimming..."
            />
          </div>
        )}
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Create account
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
