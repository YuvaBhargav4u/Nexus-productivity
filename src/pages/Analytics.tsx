import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { BarChart2, Activity, Target } from "lucide-react";

export default function Analytics() {
  const [data, setData] = useState<any>({
    financialScore: 0,
    productivityScore: 0,
    habitConsistencyScore: 0,
    dateComputed: new Date().toISOString()
  });

  async function fetchAnalytics() {
    try {
      const res = await api.get("/analytics/latest");
      if (res.data) setData(res.data);
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">System Analytics</h1>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <p style={{ color: 'var(--text-secondary)' }}>
          These scores are computed weekly in the background. They represent your overall performance across all domains.
          Last computed: {data.dateComputed ? new Date(data.dateComputed).toLocaleString() : new Date().toLocaleString()}
        </p>
      </div>

      <div className="grid-3">
        <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <Activity size={48} color="var(--accent-success)" style={{ margin: '0 auto 1rem', opacity: 0.8 }} />
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Financial Score</h3>
          <p style={{ fontSize: '3rem', fontWeight: 700 }}>
            {data.financialScore.toFixed(0)}<span style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>/100</span>
          </p>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <Target size={48} color="var(--accent-primary)" style={{ margin: '0 auto 1rem', opacity: 0.8 }} />
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Productivity Score</h3>
          <p style={{ fontSize: '3rem', fontWeight: 700 }}>
            {data.productivityScore.toFixed(0)}<span style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>/100</span>
          </p>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <BarChart2 size={48} color="var(--accent-warning)" style={{ margin: '0 auto 1rem', opacity: 0.8 }} />
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Habit Consistency</h3>
          <p style={{ fontSize: '3rem', fontWeight: 700 }}>
            {data.habitConsistencyScore.toFixed(0)}<span style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>/100</span>
          </p>
        </div>
      </div>
    </div>
  );
}
