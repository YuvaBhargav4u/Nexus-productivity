import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Plus, Book, Trash2, Edit2, Save, Tag } from "lucide-react";

export default function Journal() {
  const [entries, setEntries] = useState<any[]>([]);
  
  const [editId, setEditId] = useState<number | null>(null);
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("GOOD");
  const [tags, setTags] = useState("");

  async function fetchEntries() {
    try {
      const res = await api.get("/journal");
      setEntries(res.data);
    } catch (e) { console.error(e); }
  }

  async function saveEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    const payload = {
      content,
      mood,
      tags: tags.trim() || null,
    };

    try {
      if (editId) {
        const existing = entries.find(e => e.id === editId);
        await api.put(`/journal/${editId}`, { ...payload, date: existing.date });
        setEditId(null);
      } else {
        await api.post("/journal", { ...payload, date: new Date().toISOString() });
      }
      setContent("");
      setMood("GOOD");
      setTags("");
      fetchEntries();
    } catch (e) { console.error(e); }
  }

  function startEdit(entry: any) {
    setEditId(entry.id);
    setContent(entry.content);
    setMood(entry.mood || "GOOD");
    setTags(entry.tags || "");
  }

  async function deleteEntry(id: number) {
    try {
      await api.delete(`/journal/${id}`);
      fetchEntries();
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchEntries();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Daily Journal</h1>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {editId ? <Edit2 size={18} /> : <Plus size={18} />} 
          {editId ? "Edit Entry" : "New Entry"}
        </h3>
        <form onSubmit={saveEntry} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <textarea 
              placeholder="What's on your mind? (Supports basic markdown soon!)" 
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={4}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Tag size={16}/> Tags (comma separated)</label>
            <input 
              type="text" 
              placeholder="e.g. work, ideas, reflection" 
              value={tags} 
              onChange={e => setTags(e.target.value)} 
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="form-group" style={{ marginBottom: 0, width: '200px' }}>
              <select value={mood} onChange={e => setMood(e.target.value)}>
                <option value="GREAT">Great 😄</option>
                <option value="GOOD">Good 🙂</option>
                <option value="OKAY">Okay 😐</option>
                <option value="BAD">Bad 😞</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="primary">
                {editId ? <><Save size={18} /> Update</> : <><Plus size={18} /> Save Entry</>}
              </button>
              {editId && (
                <button type="button" onClick={() => { setEditId(null); setContent(""); setMood("GOOD"); setTags(""); }}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      <div className="grid-2">
        {entries.map((e: any) => (
          <div key={e.id} className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Book size={16}/> {new Date(e.date).toLocaleDateString()}</span>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <span className="badge">Mood: {e.mood}</span>
                <button onClick={() => startEdit(e)} style={{ padding: '0.2rem', color: 'var(--accent-secondary)', background: 'transparent', border: 'none' }}><Edit2 size={16}/></button>
                <button onClick={() => deleteEntry(e.id)} style={{ padding: '0.2rem', color: 'var(--accent-danger)', background: 'transparent', border: 'none' }}><Trash2 size={16}/></button>
              </div>
            </div>
            <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', marginBottom: e.tags ? '1rem' : '0' }}>{e.content}</p>
            {e.tags && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                {e.tags.split(',').map((tag: string, i: number) => (
                  <span key={i} style={{ background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    #{tag.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
