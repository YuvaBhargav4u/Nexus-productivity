import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Plus, Target, Trash2, Edit2, Save, CheckCircle2 } from "lucide-react";

export default function Goals() {
  const [goals, setGoals] = useState<any[]>([]);
  
  const [editId, setEditId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("FINANCIAL");
  const [targetValue, setTargetValue] = useState("");
  
  const [progressInputs, setProgressInputs] = useState<Record<number, string>>({});

  async function fetchGoals() {
    try {
      const res = await api.get("/goals");
      setGoals(res.data);
    } catch (e) { console.error(e); }
  }

  async function saveGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!title) return;
    
    const payload = {
      title,
      type,
      targetValue: targetValue ? parseFloat(targetValue) : null,
    };

    try {
      if (editId) {
        await api.put(`/goals/${editId}`, payload);
        setEditId(null);
      } else {
        await api.post("/goals", payload);
      }
      setTitle("");
      setTargetValue("");
      fetchGoals();
    } catch (e) { console.error(e); }
  }

  function startEdit(g: any) {
    setEditId(g.id);
    setTitle(g.title);
    setType(g.type);
    setTargetValue(g.targetValue ? g.targetValue.toString() : "");
  }

  async function deleteGoal(id: number) {
    try {
      await api.delete(`/goals/${id}`);
      fetchGoals();
    } catch (e) { console.error(e); }
  }

  async function addProgress(g: any) {
    const amountStr = progressInputs[g.id];
    if (!amountStr) return;
    const amount = parseFloat(amountStr);
    if (isNaN(amount)) return;

    try {
      const newCurrent = (g.currentValue || 0) + amount;
      let newStatus = g.status;
      if (g.targetValue && newCurrent >= g.targetValue) {
        newStatus = 'COMPLETED';
      }

      await api.put(`/goals/${g.id}`, {
        currentValue: newCurrent,
        status: newStatus
      });
      
      setProgressInputs(prev => ({...prev, [g.id]: ""}));
      fetchGoals();
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchGoals();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Goals</h1>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {editId ? <Edit2 size={18} /> : <Plus size={18} />} 
          {editId ? "Edit Goal" : "New Goal"}
        </h3>
        <form onSubmit={saveGoal} className="grid-3" style={{ alignItems: 'flex-end', gridTemplateColumns: '1fr auto auto auto' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Goal Title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Type</label>
            <select value={type} onChange={e => setType(e.target.value)}>
              <option value="FINANCIAL">Financial</option>
              <option value="PRODUCTIVITY">Productivity</option>
              <option value="HEALTH">Health</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Target Value (Optional)</label>
            <input type="number" step="any" value={targetValue} onChange={e => setTargetValue(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="primary" style={{ height: '44px' }}>
              {editId ? <><Save size={18} /> Update</> : <><Plus size={18} /> Add Goal</>}
            </button>
            {editId && (
              <button type="button" onClick={() => { setEditId(null); setTitle(""); setTargetValue(""); }} style={{ height: '44px' }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="grid-3">
        {goals.map((g) => {
          const isCompleted = g.status === 'COMPLETED';
          const progress = g.targetValue ? Math.min((g.currentValue / g.targetValue) * 100, 100) : 0;
          
          return (
            <div key={g.id} className="glass-panel" style={{ position: 'relative', opacity: isCompleted ? 0.7 : 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {isCompleted ? <CheckCircle2 size={20} color="var(--accent-success)" /> : <Target size={20} color="var(--accent-primary)" />}
                  <span style={{ fontWeight: 600, textDecoration: isCompleted ? 'line-through' : 'none' }}>{g.title}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => startEdit(g)} style={{ padding: '0.4rem', color: 'var(--accent-secondary)', background: 'transparent', border: 'none' }}>
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => deleteGoal(g.id)} style={{ padding: '0.4rem', color: 'var(--accent-danger)', background: 'transparent', border: 'none' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Type: <span className="badge" style={{ marginLeft: '0.5rem' }}>{g.type}</span>
              </div>
              
              {g.targetValue && (
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                    <span>{g.currentValue || 0}</span>
                    <span>{g.targetValue}</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.1)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${progress}%`, background: isCompleted ? 'var(--accent-success)' : 'var(--accent-primary)', height: '100%', transition: 'width 0.3s ease' }}></div>
                  </div>
                </div>
              )}

              {!isCompleted && g.targetValue && (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
                  <input 
                    type="number" 
                    placeholder="Amt" 
                    value={progressInputs[g.id] || ""}
                    onChange={e => setProgressInputs(prev => ({...prev, [g.id]: e.target.value}))}
                    style={{ padding: '0.4rem', fontSize: '0.9rem' }}
                  />
                  <button onClick={() => addProgress(g)} style={{ padding: '0.4rem 1rem', background: 'var(--accent-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)' }}>
                    Add
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {goals.length === 0 && (
          <div style={{ gridColumn: 'span 3', color: 'var(--text-secondary)' }}>
            No goals set. Create one above!
          </div>
        )}
      </div>
    </div>
  );
}
