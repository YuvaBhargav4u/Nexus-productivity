import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useFeatureLog } from "@/hooks/useFeatureLog";
import { Plus, Check, Trash2, Clock, AlertTriangle } from "lucide-react";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const log = useFeatureLog();

  async function fetchTasks() {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch (e) { console.error(e); }
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    try {
      await api.post("/tasks", {
        title: newTaskTitle,
        status: "TODO",
        priority,
      });
      setNewTaskTitle("");
      setPriority("MEDIUM");
      fetchTasks();
    } catch (e) { console.error(e); }
  }

  async function updateTask(id: number, status: string) {
    try {
      await api.put(`/tasks/${id}`, { status });
      fetchTasks();
    } catch (e) { console.error(e); }
  }

  async function deleteTask(id: number) {
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchTasks();
    log("ID_TASK_LIST_VIEW");
  }, []);

  const todoTasks = tasks.filter((t: any) => t.status === "TODO");
  const doneTasks = tasks.filter((t: any) => t.status === "DONE");

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Tasks</h1>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <form onSubmit={addTask} className="grid-3" style={{ alignItems: 'flex-end', gridTemplateColumns: '1fr auto auto' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Task Description</label>
            <input 
              type="text" 
              placeholder="What needs to be done?" 
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
          <button type="submit" className="primary" style={{ height: '44px' }}>
            <Plus size={18} /> Add
          </button>
        </form>
      </div>

      <div className="grid-2">
        <div className="glass-panel">
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} color="var(--accent-warning)" /> To Do ({todoTasks.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {todoTasks.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>You're all caught up!</p>}
            {todoTasks.map((t: any) => (
              <div key={t.id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 500, fontSize: '1.1rem' }}>{t.title}</span>
                  <span className={`badge ${t.priority.toLowerCase()}`}>{t.priority}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <button onClick={() => updateTask(t.id, "DONE")} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem', background: 'rgba(16, 185, 129, 0.2)', color: 'var(--accent-success)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                    <Check size={14} /> Mark as Done
                  </button>
                  <button onClick={() => deleteTask(t.id)} style={{ padding: '0.4rem', color: 'var(--accent-danger)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="glass-panel">
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Check size={20} color="var(--accent-success)" /> Done ({doneTasks.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {doneTasks.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>Completed tasks will appear here.</p>}
            {doneTasks.map((t: any) => (
              <div key={t.id} style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: 'var(--radius-sm)', opacity: 0.8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 500, textDecoration: 'line-through', color: 'var(--text-secondary)' }}>{t.title}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <button onClick={() => updateTask(t.id, "TODO")} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}>
                    Reopen
                  </button>
                  <button onClick={() => deleteTask(t.id)} style={{ padding: '0.4rem', color: 'var(--accent-danger)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
