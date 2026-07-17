import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShieldAlert,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  Wifi,
  WifiOff,
  LogOut,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useOffline } from "../../context/OfflineContext";
import { cn } from "../../lib/utils";

const primaryLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/map", label: "Live Map" },
  { to: "/shelters", label: "Shelters" },
  { to: "/donations", label: "Donate" },
];

const toolLinks = [
  { to: "/sos", label: "SOS Emergency" },
  { to: "/volunteers", label: "Volunteers" },
  { to: "/missing-persons", label: "Missing Persons" },
  { to: "/image-analysis", label: "AI Image Analysis" },
  { to: "/predictions", label: "Risk Predictions" },
  { to: "/emergency-kit", label: "Emergency Kit" },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { isOnline, pendingCount } = useOffline();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const navigate = useNavigate();
  const toolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) setToolsOpen(false);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
      isActive
        ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
          <ShieldAlert className="h-6 w-6 text-danger-600" aria-hidden="true" />
          <span className="text-lg tracking-tight">GenRescue AI</span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {primaryLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
          <div className="relative" ref={toolsRef}>
            <button
              onClick={() => setToolsOpen((o) => !o)}
              className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-expanded={toolsOpen}
              aria-haspopup="menu"
            >
              Tools <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
            {toolsOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 animate-fade-in rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                {toolLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    role="menuitem"
                    onClick={() => setToolsOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
          {user?.role === "admin" && (
            <>
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
              <NavLink to="/analytics" className={navLinkClass}>
                Analytics
              </NavLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span
            className="hidden items-center gap-1 rounded-full px-2 py-1 text-xs font-medium sm:flex"
            title={isOnline ? "Online" : "Offline — SOS requests are queued locally"}
          >
            {isOnline ? (
              <Wifi className="h-4 w-4 text-safe-600" aria-hidden="true" />
            ) : (
              <WifiOff className="h-4 w-4 text-danger-600" aria-hidden="true" />
            )}
            {pendingCount > 0 && (
              <span className="rounded-full bg-warning-100 px-1.5 text-warning-700 dark:bg-warning-900/30 dark:text-warning-300">
                {pendingCount} queued
              </span>
            )}
          </span>

          <button
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <UserIcon className="h-4 w-4" aria-hidden="true" />
                {user.full_name.split(" ")[0]}
                <span className="text-xs text-slate-400 capitalize">({user.role})</span>
              </span>
              <button
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="btn-outline !px-3 !py-1.5"
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-outline !px-3 !py-1.5">
                Log in
              </Link>
              <Link to="/register" className="btn-primary !px-3 !py-1.5">
                Sign up
              </Link>
            </div>
          )}

          <Link to="/sos" className="btn-danger animate-pulse-ring !hidden !px-3 !py-1.5 sm:!inline-flex">
            SOS
          </Link>

          <button
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-slate-200 px-4 py-3 dark:border-slate-800 lg:hidden">
          <div className="flex flex-col gap-1">
            {[...primaryLinks, ...toolLinks].map((link) => (
              <NavLink key={link.to} to={link.to} className={navLinkClass} onClick={() => setMobileOpen(false)}>
                {link.label}
              </NavLink>
            ))}
            {user?.role === "admin" && (
              <>
                <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Admin
                </NavLink>
                <NavLink to="/analytics" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Analytics
                </NavLink>
              </>
            )}
            <div className="mt-2 flex gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              {user ? (
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    navigate("/");
                  }}
                  className="btn-outline flex-1"
                >
                  Log out ({user.full_name.split(" ")[0]})
                </button>
              ) : (
                <>
                  <Link to="/login" className="btn-outline flex-1" onClick={() => setMobileOpen(false)}>
                    Log in
                  </Link>
                  <Link to="/register" className="btn-primary flex-1" onClick={() => setMobileOpen(false)}>
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
