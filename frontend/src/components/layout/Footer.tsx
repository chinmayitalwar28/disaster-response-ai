import { Link } from "react-router-dom";
import { ShieldAlert, Globe, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <ShieldAlert className="h-5 w-5 text-danger-600" aria-hidden="true" />
            GenRescue AI
          </div>
          <p className="mt-2 max-w-xs text-sm text-slate-500 dark:text-slate-400">
            An AI-powered disaster response platform connecting citizens, volunteers, and government agencies for
            faster, coordinated relief.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Platform</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><Link to="/dashboard" className="hover:text-brand-600">Live Dashboard</Link></li>
            <li><Link to="/map" className="hover:text-brand-600">Disaster Map</Link></li>
            <li><Link to="/predictions" className="hover:text-brand-600">Risk Predictions</Link></li>
            <li><Link to="/analytics" className="hover:text-brand-600">Analytics</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Get Involved</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><Link to="/volunteers" className="hover:text-brand-600">Volunteer</Link></li>
            <li><Link to="/donations" className="hover:text-brand-600">Donate</Link></li>
            <li><Link to="/register" className="hover:text-brand-600">Create Account</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Emergency</h3>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            In immediate danger? Use the SOS button in the app, or call your local emergency services directly.
          </p>
          <div className="mt-3 flex gap-3">
            <span aria-label="Website (placeholder for this demo)" className="text-slate-400" title="Website — not linked in this demo build">
              <Globe className="h-5 w-5" />
            </span>
            <a href="mailto:contact@genrescue.ai" aria-label="Email GenRescue AI" className="text-slate-400 hover:text-brand-600">
              <Mail className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Built for a national-level hackathon demo. All disaster data shown is simulated for demonstration purposes.
      </div>
    </footer>
  );
}
