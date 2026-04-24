import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useFeatureLog } from "@/hooks/useFeatureLog";
import { Plus, Check, Trash2, Clock, Edit2, Play, CornerUpLeft, LayoutDashboard } from "lucide-react";

export default function Tasks() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [editId, setEditId] = useState<number | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const log = useFeatureLog();

  async function fetchTasks() {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch (e) { console.error(e); }
  }

  async function saveTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    try {
      const payload = {
        title: newTaskTitle,
        description,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        priority,
      };

      if (editId) {
        const existing = tasks.find(t => t.id === editId);
        await api.put(`/tasks/${editId}`, { ...payload, status: existing?.status || "TODO" });
        setEditId(null);
      } else {
        await api.post("/tasks", { ...payload, status: "TODO" });
      }
      
      setNewTaskTitle("");
      setDescription("");
      setDueDate("");
      setPriority("MEDIUM");
      fetchTasks();
    } catch (e) { console.error(e); }
  }

  function startEdit(t: any) {
    setEditId(t.id);
    setNewTaskTitle(t.title);
    setDescription(t.description || "");
    setDueDate(t.dueDate ? new Date(t.dueDate).toISOString().split('T')[0] : "");
    setPriority(t.priority);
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
  const inProgressTasks = tasks.filter((t: any) => t.status === "IN_PROGRESS");
  const doneTasks = tasks.filter((t: any) => t.status === "DONE");

  const renderTaskCard = (t: any, showMoveToProg: boolean, showMoveToDone: boolean, showReopen: boolean) => (
    <div key={t.id} style={{ background: t.status === 'DONE' ? 'rgba(16, 185, 129, 0.05)' : 'rgba(0,0,0,0.2)', border: t.status === 'DONE' ? '1px solid rgba(16, 185, 129, 0.1)' : '1px solid var(--border-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', opacity: t.status === 'DONE' ? 0.8 : 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <span style={{ fontWeight: 500, fontSize: '1.1rem', textDecoration: t.status === 'DONE' ? 'line-through' : 'none', color: t.status === 'DONE' ? 'var(--text-secondary)' : 'var(--text-primary)' }}>{t.title}</span>
        <span className={`badge ${t.priority.toLowerCase()}`}>{t.priority}</span>
      </div>
      {t.description && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{t.description}</p>}
      {t.dueDate && <div style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>Due: {new Date(t.dueDate).toLocaleDateString()}</div>}
      
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
        {showMoveToProg && <button onClick={() => updateTask(t.id, "IN_PROGRESS")} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}><Play size={14}/> Start</button>}
        {showMoveToDone && <button onClick={() => updateTask(t.id, "DONE")} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem', background: 'rgba(16, 185, 129, 0.2)', color: 'var(--accent-success)', border: '1px solid rgba(16, 185, 129, 0.3)' }}><Check size={14} /> Done</button>}
        {showReopen && <button onClick={() => updateTask(t.id, "TODO")} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}><CornerUpLeft size={14}/> Reopen</button>}
        
        <button onClick={() => startEdit(t)} style={{ padding: '0.4rem', color: 'var(--accent-secondary)' }}><Edit2 size={14} /></button>
        <button onClick={() => deleteTask(t.id)} style={{ padding: '0.4rem', color: 'var(--accent-danger)' }}><Trash2 size={14} /></button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Tasks (Kanban)</h1>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {editId ? <Edit2 size={18} /> : <Plus size={18} />} 
          {editId ? "Edit Task" : "New Task"}
        </h3>
        <form onSubmit={saveTask} className="grid-4" style={{ alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Title</label>
            <input type="text" placeholder="What needs to be done?" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} required />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Description</label>
            <input type="text" placeholder="Optional details..." value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Due Date</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
          <div style={{ gridColumn: 'span 4', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button type="submit" className="primary" style={{ height: '44px' }}>
              {editId ? "Update Task" : "Add Task"}
            </button>
            {editId && (
              <button type="button" onClick={() => { setEditId(null); setNewTaskTitle(""); setDescription(""); setDueDate(""); }} style={{ height: '44px' }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="grid-3">
        <div className="glass-panel">
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} color="var(--accent-warning)" /> To Do ({todoTasks.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {todoTasks.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No tasks here.</p>}
            {todoTasks.map(t => renderTaskCard(t, true, true, false))}
          </div>
        </div>
        
        <div className="glass-panel">
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <LayoutDashboard size={20} color="var(--accent-primary)" /> In Progress ({inProgressTasks.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {inProgressTasks.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No active tasks.</p>}
            {inProgressTasks.map(t => renderTaskCard(t, false, true, true))}
          </div>
        </div>

        <div className="glass-panel">
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Check size={20} color="var(--accent-success)" /> Done ({doneTasks.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {doneTasks.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>Completed tasks appear here.</p>}
            {doneTasks.map(t => renderTaskCard(t, false, false, true))}
          </div>
        </div>
      </div>
    </div>
  );
}
