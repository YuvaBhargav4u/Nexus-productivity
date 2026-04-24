import { useState, useEffect } from "react";
import { Save } from "lucide-react";

export default function Settings() {
  const [theme, setTheme] = useState("dark");
  const [currency, setCurrency] = useState("usd");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("nexus_theme") || "dark";
    const c = localStorage.getItem("nexus_currency") || "usd";
    setTheme(t);
    setCurrency(c);
  }, []);

  const handleSave = () => {
    localStorage.setItem("nexus_theme", theme);
    localStorage.setItem("nexus_currency", currency);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
      </div>

      <div className="glass-panel" style={{ maxWidth: '600px' }}>
        <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>Preferences</h3>
        
        <div className="form-group">
          <label>Theme</label>
          <select value={theme} onChange={e => setTheme(e.target.value)}>
            <option value="dark">Dark Mode (Default)</option>
            <option value="light">Light Mode (Coming Soon)</option>
          </select>
        </div>

        <div className="form-group">
          <label>Default Currency</label>
          <select value={currency} onChange={e => setCurrency(e.target.value)}>
            <option value="usd">USD ($)</option>
            <option value="eur">EUR (€)</option>
            <option value="gbp">GBP (£)</option>
            <option value="inr">INR (₹)</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
          <button className="primary" onClick={handleSave}>
            <Save size={18} /> Save Preferences
          </button>
          {saved && <span style={{ color: 'var(--accent-success)', fontSize: '0.9rem' }}>Settings saved successfully!</span>}
        </div>
      </div>
    </div>
  );
}
