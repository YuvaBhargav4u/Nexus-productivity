import { useState } from "react";
import { api } from "../lib/api";
import { FileText, Download, DollarSign, Calendar } from "lucide-react";

export default function Reports() {
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  async function generateReport(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const payload: any = {};
      if (startDate && endDate) {
        payload.startDate = startDate;
        payload.endDate = endDate;
      }
      const res = await api.post("/reports/generate", payload);
      setReportData({ ...res.data, dateRange: payload.startDate ? `${payload.startDate} to ${payload.endDate}` : 'All Time' });
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  const exportReport = () => {
    if (!reportData) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportData, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `nexus_report_${new Date().toISOString().split('T')[0]}.json`);
    dlAnchorElem.click();
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Financial Reports</h1>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
          Generate a comprehensive financial report utilizing multi-table joins computed off the main thread.
        </p>
        
        <form onSubmit={generateReport} style={{ display: 'flex', justifyContent: 'center', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ marginBottom: 0, textAlign: 'left' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Calendar size={14}/> Start Date (Optional)</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0, textAlign: 'left' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Calendar size={14}/> End Date (Optional)</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </div>
          <button type="submit" className="primary" disabled={loading} style={{ padding: '0 2rem', height: '44px' }}>
            <FileText size={18} /> {loading ? "Generating..." : "Generate Report"}
          </button>
        </form>
      </div>

      {reportData && (
        <div className="grid-3 animate-fade-in">
          <div className="glass-panel" style={{ gridColumn: 'span 3', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0 }}>Report Summary</h2>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Period: {reportData.dateRange}</span>
            </div>
            <button onClick={exportReport} className="secondary"><Download size={18} style={{ marginRight: '0.5rem' }}/> Export JSON</button>
          </div>

          {reportData.error ? (
            <div className="glass-panel" style={{ gridColumn: 'span 3', textAlign: 'center', color: 'var(--accent-danger)' }}>
              <p>Error generating report: {reportData.error}</p>
            </div>
          ) : (
            <>
              <div className="glass-panel">
                <h3 style={{ color: 'var(--text-secondary)' }}>Total Income</h3>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-success)' }}>
                  +${reportData.income?.toFixed(2) || "0.00"}
                </p>
              </div>
          <div className="glass-panel">
            <h3 style={{ color: 'var(--text-secondary)' }}>Total Expenses</h3>
            <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-danger)' }}>
              -${reportData.expenses?.toFixed(2) || "0.00"}
            </p>
          </div>
          <div className="glass-panel">
            <h3 style={{ color: 'var(--text-secondary)' }}>Net Worth</h3>
            <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
              ${reportData.netWorth?.toFixed(2) || "0.00"}
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>* Net worth is always current value, ignoring date range.</p>
          </div>
          <div className="glass-panel" style={{ gridColumn: 'span 3' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                <DollarSign size={20} /> Cash Flow Summary
              </h3>
            </div>
            <p style={{ fontSize: '1.2rem' }}>Net Cash Flow: <strong style={{ color: reportData.cashFlow >= 0 ? 'var(--accent-success)' : 'var(--accent-danger)'}}>${reportData.cashFlow?.toFixed(2)}</strong></p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2rem' }}>
              Report generated at: {new Date(reportData.generatedAt).toLocaleString()}
            </p>
          </div>
          </>
          )}
        </div>
      )}
    </div>
  );
}
