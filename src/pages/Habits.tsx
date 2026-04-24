import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, CheckCircle, Circle, Trash2, Calendar } from "lucide-react";

export default function Habits() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [newHabit, setNewHabit] = useState("");

  async function fetchData() {
    try {
      const [resTpl, resLogs] = await Promise.all([
        api.get("/habits/templates"),
        api.get("/habits/logs")
      ]);
      setTemplates(resTpl.data);
      setLogs(resLogs.data);
    } catch (e) { console.error(e); }
  }

  async function addHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!newHabit.trim()) return;
    try {
      await api.post("/habits/templates", { name: newHabit });
      setNewHabit("");
      fetchData();
    } catch (e) { console.error(e); }
  }

  async function toggleLog(habitId: number) {
    const today = new Date().toISOString().split('T')[0];
    const existing = logs.find((l: any) => l.habitId === habitId && l.date.startsWith(today));
    
    try {
      if (existing) {
        await api.put(`/habits/logs/${existing.id}`, { done: !existing.done });
      } else {
        await api.post("/habits/logs", { habitId, date: new Date().toISOString(), done: true });
      }
      fetchData();
    } catch (e) { console.error(e); }
  }

  async function deleteHabit(id: number) {
    try {
      await api.delete(`/habits/templates/${id}`);
      fetchData();
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Daily Habits</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          <Calendar size={20} />
          <span style={{ fontSize: '1.1rem' }}>{todayStr}</span>
        </div>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <form onSubmit={addHabit} style={{ display: 'flex', gap: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
            <input 
              type="text" 
              placeholder="What habit do you want to build?" 
              value={newHabit}
              onChange={(e) => setNewHabit(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="primary" style={{ height: '44px' }}>
            <Plus size={18} /> Add Habit
          </button>
        </form>
      </div>

      <div className="grid-3">
        {templates.map((h: any) => {
          const today = new Date().toISOString().split('T')[0];
          const isDone = logs.some((l: any) => l.habitId === h.id && l.date.startsWith(today) && l.done);
          return (
            <div key={h.id} className="glass-panel" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              border: isDone ? '1px solid rgba(16, 185, 129, 0.4)' : undefined,
              background: isDone ? 'rgba(16, 185, 129, 0.05)' : undefined,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                <button onClick={() => toggleLog(h.id)} style={{ 
                  background: 'transparent', 
                  border: 'none', 
                  padding: 0, 
                  color: isDone ? 'var(--accent-success)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'transform 0.2s',
                  transform: isDone ? 'scale(1.1)' : 'scale(1)'
                }}>
                  {isDone ? <CheckCircle size={32} /> : <Circle size={32} />}
                </button>
                <span style={{ fontSize: '1.2rem', fontWeight: 500, textDecoration: isDone ? 'line-through' : 'none', color: isDone ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                  {h.name}
                </span>
              </div>
              <button onClick={() => deleteHabit(h.id)} style={{ padding: '0.4rem', color: 'var(--accent-danger)', background: 'transparent', border: 'none' }}>
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
        {templates.length === 0 && (
          <p style={{ color: 'var(--text-secondary)', gridColumn: 'span 3' }}>No habits added yet. Start small!</p>
        )}
      </div>
    </div>
  );
}
