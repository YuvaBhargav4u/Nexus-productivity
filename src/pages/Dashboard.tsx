import { useEffect, useState, lazy, Suspense } from "react";
import { api } from "@/lib/api";
import { useFeatureLog } from "@/hooks/useFeatureLog";
import { ArrowUpRight, ArrowDownRight, Clock, CheckCircle, Target, Book, Settings2, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { FeatureWrapper } from "@/components/FeatureWrapper";

const HeavyChart = lazy(() => import("@/components/HeavyChart"));

export default function Dashboard() {
  const log = useFeatureLog();
  const [data, setData] = useState({
    accounts: [],
    transactions: [],
    investments: [],
    tasks: [],
    goals: [],
    journal: []
  });
  const [showCustomize, setShowCustomize] = useState(false);
  const [widgets, setWidgets] = useState({
    summary: true,
    transactions: true,
    tasks: true,
    chart: true,
    goals: true,
    journal: true
  });

  async function fetchData() {
    try {
      const [resAcc, resTx, resInv, resTasks, resGoals, resJournal] = await Promise.all([
        api.get("/accounts"),
        api.get("/transactions"),
        api.get("/investments"),
        api.get("/tasks"),
        api.get("/goals"),
        api.get("/journal")
      ]);
      setData({
        accounts: resAcc.data,
        transactions: resTx.data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        investments: resInv.data,
        tasks: resTasks.data,
        goals: resGoals.data,
        journal: resJournal.data
      });
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchData();
    log("ID_DASHBOARD_VIEW");
  }, []);

  const totalAccountBalance = data.accounts.reduce((acc, curr: any) => acc + curr.balance, 0);
  const totalInvestmentValue = data.investments.reduce((acc, curr: any) => acc + (curr.quantity * curr.price), 0);
  const totalNetWorth = totalAccountBalance + totalInvestmentValue;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlySpending = data.transactions
    .filter((t: any) => {
      const d = new Date(t.date);
      return t.type === "EXPENSE" && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((acc, curr: any) => acc + curr.amount, 0);

  const activeTasks = data.tasks.filter((t: any) => t.status === "TODO");

  return (
    <div>
      <div className="page-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Dashboard</h1>
          <div style={{ color: 'var(--text-secondary)' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/tasks" className="button primary" style={{ display: 'inline-flex', padding: '0.5rem 1rem', background: 'var(--accent-primary)', color: '#fff', borderRadius: 'var(--radius-sm)' }}>
            <Plus size={18} style={{ marginRight: '0.5rem' }}/> Quick Task
          </Link>
          <Link to="/time-tracking" className="button secondary" style={{ display: 'inline-flex', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: 'var(--radius-sm)' }}>
            <Clock size={18} style={{ marginRight: '0.5rem' }}/> Log Time
          </Link>
          <button onClick={() => setShowCustomize(!showCustomize)} style={{ padding: '0.5rem 1rem', background: showCustomize ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)' }}>
            <Settings2 size={18} /> Customize
          </button>
        </div>
      </div>

      {showCustomize && (
        <div className="glass-panel animate-fade-in" style={{ marginBottom: '2rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <h3 style={{ width: '100%', marginBottom: '0.5rem', fontSize: '1.1rem' }}>Dashboard Widgets</h3>
          {Object.keys(widgets).map((key) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', textTransform: 'capitalize' }}>
              <input 
                type="checkbox" 
                checked={(widgets as any)[key]} 
                onChange={() => setWidgets(prev => ({...prev, [key]: !(prev as any)[key]}))}
                style={{ width: 'auto' }}
              />
              {key}
            </label>
          ))}
        </div>
      )}
      
      {widgets.summary && (
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="glass-panel">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 500 }}>Total Net Worth</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 700, color: totalNetWorth >= 0 ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
            ${totalNetWorth.toFixed(2)}
          </p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Cash: ${totalAccountBalance.toFixed(2)}</span>
            <span style={{ color: 'var(--text-secondary)' }}>Assets: ${totalInvestmentValue.toFixed(2)}</span>
          </div>
        </div>
        
        <div className="glass-panel">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 500 }}>Monthly Spending</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-warning)' }}>
            ${monthlySpending.toFixed(2)}
          </p>
          <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            This month
          </div>
        </div>

        <div className="glass-panel">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 500 }}>Active Tasks</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
            {activeTasks.length}
          </p>
          <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Pending items
          </div>
        </div>
      </div>
      )}

      <div className="grid-2">
        {widgets.transactions && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>Recent Transactions</h3>
            <Link to="/transactions" style={{ fontSize: '0.9rem' }}>View All</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.transactions.slice(0, 5).map((t: any) => (
              <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ 
                    width: '40px', height: '40px', borderRadius: '50%', 
                    background: t.type === 'INCOME' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: t.type === 'INCOME' ? 'var(--accent-success)' : 'var(--accent-danger)'
                  }}>
                    {t.type === 'INCOME' ? <ArrowDownRight size={20} /> : <ArrowUpRight size={20} />}
                  </div>
                  <div>
                    <div style={{ fontWeight: 500 }}>{t.description || "Transaction"}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {new Date(t.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div style={{ fontWeight: 600, color: t.type === 'INCOME' ? 'var(--accent-success)' : 'var(--text-primary)' }}>
                  {t.type === 'INCOME' ? '+' : '-'}${t.amount.toFixed(2)}
                </div>
              </div>
            ))}
            {data.transactions.length === 0 && <div style={{ color: 'var(--text-secondary)' }}>No recent transactions.</div>}
          </div>
        </div>
        )}
        {widgets.tasks && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>Upcoming Tasks</h3>
            <Link to="/tasks" style={{ fontSize: '0.9rem' }}>View All</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {activeTasks.slice(0, 5).map((t: any) => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                <Clock size={18} color="var(--accent-warning)" />
                <div style={{ flex: 1, fontWeight: 500 }}>{t.title}</div>
                <span className={`badge ${t.priority.toLowerCase()}`}>{t.priority}</span>
              </div>
            ))}
            {activeTasks.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)', padding: '2rem 0' }}>
                <CheckCircle size={48} style={{ opacity: 0.2 }} />
                <p>All caught up!</p>
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      {widgets.chart && (
      <div style={{ marginTop: '2rem' }}>
        <FeatureWrapper enabled={true}>
          <Suspense fallback={<div className="glass-panel" style={{ textAlign: 'center', padding: '2rem' }}>Loading Chart...</div>}>
            <HeavyChart />
          </Suspense>
        </FeatureWrapper>
      </div>
      )}

      <div className="grid-2" style={{ marginTop: '2rem' }}>
        {widgets.goals && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Target size={20} color="var(--accent-primary)" /> Active Goals
            </h3>
            <Link to="/goals" style={{ fontSize: '0.9rem' }}>View All</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.goals.filter((g: any) => g.status === 'ACTIVE').slice(0, 3).map((g: any) => {
              const progress = g.targetValue ? Math.min((g.currentValue / g.targetValue) * 100, 100) : 0;
              return (
                <div key={g.id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 500 }}>{g.title}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{progress.toFixed(0)}%</span>
                  </div>
                  {g.targetValue && (
                    <div style={{ background: 'rgba(255,255,255,0.1)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${progress}%`, background: 'var(--accent-primary)', height: '100%' }}></div>
                    </div>
                  )}
                </div>
              );
            })}
            {data.goals.length === 0 && <div style={{ color: 'var(--text-secondary)' }}>No active goals.</div>}
          </div>
        </div>
        )}
        {widgets.journal && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Book size={20} color="var(--accent-warning)" /> Recent Journal
            </h3>
            <Link to="/journal" style={{ fontSize: '0.9rem' }}>View All</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.journal.slice(0, 2).map((j: any) => (
               <div key={j.id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {new Date(j.date).toLocaleDateString()}
                    </span>
                    <span className={`badge`} style={{ opacity: 0.8 }}>Mood: {j.mood}</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {j.content}
                  </p>
               </div>
            ))}
            {data.journal.length === 0 && <div style={{ color: 'var(--text-secondary)' }}>No recent entries.</div>}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
