import { useState } from "react";
import { Check, Moon, Sun } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { useFinance } from "../context/FinanceContext";
import type { Currency } from "../types";

export default function Settings() {
  const { theme, setTheme, currency, setCurrency, resetData } = useFinance();
  const [saved, setSaved] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function changeCurrency(value: Currency) {
    setCurrency(value);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return <>
    <PageHeader eyebrow="PREFERENCES" title="Settings" description="Make your finance dashboard feel like yours." />
    <div className="settings-layout">
      <section className="panel settings-panel"><div className="panel-heading"><div><h2>Appearance</h2><p>Choose the look that works best for you</p></div></div><div className="setting-row"><div><strong>Color theme</strong><p>Switch between light and dark mode</p></div><div className="theme-switch"><button className={theme === "light" ? "selected" : ""} onClick={() => setTheme("light")}><Sun size={16} /> Light</button><button className={theme === "dark" ? "selected" : ""} onClick={() => setTheme("dark")}><Moon size={16} /> Dark</button></div></div></section>
      <section className="panel settings-panel"><div className="panel-heading"><div><h2>Regional preferences</h2><p>Set how money values are displayed</p></div></div><div className="setting-row"><div><strong>Currency</strong><p>Changes the display format, not existing amounts</p></div><select className="setting-select" value={currency} onChange={(event) => changeCurrency(event.target.value as Currency)}><option value="USD">USD — US Dollar ($)</option><option value="EUR">EUR — Euro (€)</option><option value="GBP">GBP — British Pound (£)</option><option value="INR">INR — Indian Rupee (₹)</option></select></div>{saved && <p className="saved-message"><Check size={15} /> Preference saved on this device</p>}</section>
      <section className="panel settings-panel"><div className="panel-heading"><div><h2>Your data</h2><p>All information is saved locally in this browser</p></div></div><div className="setting-row"><div><strong>Reset demo data</strong><p>Restore the sample transactions and default budgets</p></div><button className="button button-danger" onClick={() => setShowConfirm(true)}>Reset data</button></div></section>
    </div>
    {showConfirm && <div className="modal-backdrop"><section className="modal-panel confirm-panel" role="alertdialog" aria-modal="true" aria-labelledby="reset-title"><div className="modal-heading"><div><p className="eyebrow">PLEASE CONFIRM</p><h2 id="reset-title">Reset all finance data?</h2></div></div><p>This replaces your transactions and budgets with the original demo data on this device.</p><div className="form-actions"><button className="button button-quiet" onClick={() => setShowConfirm(false)}>Cancel</button><button className="button button-danger" onClick={() => { resetData(); setShowConfirm(false); }}>Reset data</button></div></section></div>}
  </>;
}
