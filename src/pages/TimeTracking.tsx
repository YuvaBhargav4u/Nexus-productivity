import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Play, Square, Clock, Plus, Trash2, Edit2, Save } from "lucide-react";

export default function TimeTracking() {
  const [logs, setLogs] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  
  const [description, setDescription] = useState("");
  const [taskId, setTaskId] = useState("");
  
  const [isTracking, setIsTracking] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const [isManual, setIsManual] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [manualStart, setManualStart] = useState("");
  const [manualEnd, setManualEnd] = useState("");

  async function fetchData() {
    try {
      const [resLogs, resTasks] = await Promise.all([
        api.get("/time-tracking"),
        api.get("/tasks")
      ]);
      setLogs(resLogs.data);
      setTasks(resTasks.data);
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let interval: any;
    if (isTracking && startTime) {
      interval = setInterval(() => {
        setElapsed(Math.floor((new Date().getTime() - startTime.getTime()) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTracking, startTime]);

  async function toggleTracking() {
    if (isTracking) {
      setIsTracking(false);
      try {
        await api.post("/time-tracking", {
          description: description || "Untitled task",
          taskId: taskId ? parseInt(taskId) : null,
          startTime: startTime?.toISOString(),
          endTime: new Date().toISOString(),
          duration: elapsed,
        });
        setDescription("");
        setTaskId("");
        setElapsed(0);
        setStartTime(null);
        fetchData();
      } catch (e) { console.error(e); }
    } else {
      setIsTracking(true);
      setStartTime(new Date());
    }
  }

  async function saveManualEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!manualStart || !manualEnd) return;
    
    const start = new Date(manualStart);
    const end = new Date(manualEnd);
    const duration = Math.floor((end.getTime() - start.getTime()) / 1000);

    const payload = {
      description: description || "Untitled log",
      taskId: taskId ? parseInt(taskId) : null,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      duration: duration > 0 ? duration : 0
    };

    try {
      if (editId) {
        await api.put(`/time-tracking/${editId}`, payload);
        setEditId(null);
      } else {
        await api.post("/time-tracking", payload);
      }
      setIsManual(false);
      setDescription("");
      setTaskId("");
      setManualStart("");
      setManualEnd("");
      fetchData();
    } catch (e) { console.error(e); }
  }

  function startEdit(l: any) {
    setIsManual(true);
    setEditId(l.id);
    setDescription(l.description);
    setTaskId(l.taskId ? l.taskId.toString() : "");
    // datetime-local input expects YYYY-MM-DDThh:mm
    setManualStart(new Date(l.startTime).toISOString().slice(0,16));
    setManualEnd(l.endTime ? new Date(l.endTime).toISOString().slice(0,16) : "");
  }

  async function deleteLog(id: number) {
    try {
      await api.delete(`/time-tracking/${id}`);
      fetchData();
    } catch (e) { console.error(e); }
  }

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const setCurrentTime = (setter: any) => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    setter(now.toISOString().slice(0,16));
  };

  return (
    <div>
      <div className="page-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Time Tracking</h1>
        </div>
        <div>
          <button onClick={() => { setIsManual(!isManual); setEditId(null); }} style={{ background: isManual ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)' }}>
            {isManual ? "Timer Mode" : "Manual Entry Mode"}
          </button>
        </div>
      </div>

      {!isManual ? (
        <div className="glass-panel" style={{ marginBottom: '2rem', textAlign: 'center', padding: '3rem 1rem' }}>
          <h2 style={{ fontSize: '4rem', fontWeight: 700, fontFamily: 'monospace', marginBottom: '1rem', color: isTracking ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
            {formatTime(elapsed)}
          </h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <input 
              type="text" 
              placeholder="What are you working on?" 
              value={description}
              onChange={e => setDescription(e.target.value)}
              disabled={isTracking}
              style={{ width: '300px' }}
            />
            <select value={taskId} onChange={e => setTaskId(e.target.value)} disabled={isTracking} style={{ width: '200px' }}>
              <option value="">No specific task</option>
              {tasks.filter(t => t.status !== 'DONE').map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
            <button onClick={toggleTracking} className={isTracking ? "danger" : "primary"} style={{ padding: '0.8rem 2rem' }}>
              {isTracking ? <><Square size={20} /> Stop</> : <><Play size={20} /> Start</>}
            </button>
          </div>
        </div>
      ) : (
        <div className="glass-panel" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {editId ? <Edit2 size={18} /> : <Plus size={18} />} 
            {editId ? "Edit Log" : "Manual Time Log"}
          </h3>
          <form onSubmit={saveManualEntry} className="grid-2">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Description</label>
              <input type="text" value={description} onChange={e => setDescription(e.target.value)} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Associated Task</label>
              <select value={taskId} onChange={e => setTaskId(e.target.value)}>
                <option value="">No specific task</option>
                {tasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                Start Time
                <button type="button" onClick={() => setCurrentTime(setManualStart)} style={{ padding: '0 0.5rem', fontSize: '0.75rem', height: 'auto', background: 'transparent', color: 'var(--accent-primary)', border: 'none' }}>Set to Now</button>
              </label>
              <input type="datetime-local" value={manualStart} onChange={e => setManualStart(e.target.value)} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                End Time
                <button type="button" onClick={() => setCurrentTime(setManualEnd)} style={{ padding: '0 0.5rem', fontSize: '0.75rem', height: 'auto', background: 'transparent', color: 'var(--accent-primary)', border: 'none' }}>Set to Now</button>
              </label>
              <input type="datetime-local" value={manualEnd} onChange={e => setManualEnd(e.target.value)} required />
            </div>
            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button type="submit" className="primary" style={{ height: '44px' }}>
                {editId ? <><Save size={18} /> Update Log</> : <><Save size={18} /> Save Log</>}
              </button>
              {editId && (
                <button type="button" onClick={() => { setEditId(null); setIsManual(false); }} style={{ height: '44px' }}>Cancel</button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="glass-panel">
        <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} /> Recent Logs
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          {logs.slice().reverse().map((l: any) => {
            const task = tasks.find(t => t.id === l.taskId);
            return (
              <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-sm)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{l.description}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {new Date(l.startTime).toLocaleTimeString()} - {l.endTime ? new Date(l.endTime).toLocaleTimeString() : 'Ongoing'}
                    {task && <span style={{ marginLeft: '1rem', color: 'var(--accent-primary)' }}>Task: {task.title}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ fontWeight: 600, color: 'var(--accent-primary)', fontSize: '1.2rem' }}>
                    {formatTime(l.duration || 0)}
                  </div>
                  <button onClick={() => startEdit(l)} style={{ padding: '0.4rem', color: 'var(--accent-secondary)', background: 'transparent', border: 'none' }}><Edit2 size={16}/></button>
                  <button onClick={() => deleteLog(l.id)} style={{ padding: '0.4rem', color: 'var(--accent-danger)', background: 'transparent', border: 'none' }}><Trash2 size={16}/></button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
