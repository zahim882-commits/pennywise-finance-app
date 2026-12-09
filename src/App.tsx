import { Suspense, lazy, useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ArrowDownUp, CalendarDays, ChartNoAxesCombined, CircleHelp, Download, LayoutDashboard, Leaf, Settings as SettingsIcon, Target } from "lucide-react";
import { useFinance } from "./context/FinanceContext";

const DailyTracker = lazy(() => import("./pages/DailyTracker"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Transactions = lazy(() => import("./pages/Transactions"));
const Budgets = lazy(() => import("./pages/Budgets"));
const Reports = lazy(() => import("./pages/Reports"));
const Settings = lazy(() => import("./pages/Settings"));

const navigation = [
  { label: "Daily tracker", to: "/", icon: CalendarDays },
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", to: "/transactions", icon: ArrowDownUp },
  { label: "Budgets", to: "/budget", icon: Target },
  { label: "Reports", to: "/reports", icon: ChartNoAxesCombined },
];

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => setInstallPrompt(null);

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    if (window.matchMedia("(display-mode: standalone)").matches) setInstallPrompt(null);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function install() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  return installPrompt
    ? <button className="button button-primary install-button" onClick={install}><Download size={15} /> Install app</button>
    : null;
}

function Sidebar() {
  const location = useLocation();
  const transactionCount = useFinance().transactions.length;
  return <aside className="sidebar">
    <NavLink to="/" className="brand"><span className="brand-mark"><Leaf size={19} /></span><span>pennywise<small>PERSONAL FINANCE</small></span></NavLink>
    <div className="nav-section-label">MENU</div>
    <nav className="main-nav" aria-label="Main navigation">
      {navigation.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><Icon size={18} /><span>{label}</span>{label === "Transactions" && <span className="nav-count">{transactionCount}</span>}</NavLink>)}
    </nav>
    <div className="sidebar-spacer" />
    <div className="sidebar-tip"><span className="tip-icon"><CircleHelp size={17} /></span><strong>A little tip</strong><p>Small, consistent savings habits can make a big difference over time.</p></div>
    <NavLink to="/settings" className={({ isActive }) => `nav-link settings-link ${isActive || location.pathname === "/settings" ? "active" : ""}`}><SettingsIcon size={18} /><span>Settings</span></NavLink>
    <div className="sidebar-profile"><span className="avatar">Y</span><span><strong>Your workspace</strong><small>Personal account</small></span><span className="online-dot" /></div>
  </aside>;
}

function AppLayout() {
  const { theme, storageError } = useFinance();
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return <div className="app-shell">
    <Sidebar />
    <div className="main-column">
      <header className="topbar"><div className="mobile-brand"><span className="brand-mark"><Leaf size={17} /></span>pennywise</div><span className="today-label">{today}</span><div className="topbar-right"><InstallButton /><span className={`local-indicator ${storageError ? "storage-unavailable" : ""}`}><i />{storageError ? "Storage unavailable" : "Saved on this device"}</span><span className="avatar small-avatar">Y</span></div></header>
      <main className="page-content">{storageError && <div className="storage-warning" role="status">{storageError}</div>}<Suspense fallback={<div className="page-loading" role="status">Loading your finance dashboard…</div>}><Routes><Route path="/" element={<DailyTracker />} /><Route path="/dashboard" element={<Dashboard />} /><Route path="/transactions" element={<Transactions />} /><Route path="/budget" element={<Budgets />} /><Route path="/reports" element={<Reports />} /><Route path="/settings" element={<Settings />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></Suspense></main>
      <footer className="app-footer"><span>Made for mindful money moments.</span><span>Private by design · Your data stays on this device</span></footer>
    </div>
    <nav className="mobile-nav" aria-label="Mobile navigation">{navigation.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}><Icon size={19} /><span>{label}</span></NavLink>)}<NavLink to="/settings" className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}><SettingsIcon size={19} /><span>Settings</span></NavLink></nav>
  </div>;
}

export default function App() {
  return <AppLayout />;
}
