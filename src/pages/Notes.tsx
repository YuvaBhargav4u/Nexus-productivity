import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, Trash2, Edit3 } from "lucide-react";

export default function Notes() {
  const [data, setData] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  async function fetchData() {
    try {
      const res = await api.get("/notes");
      setData(res.data);
    } catch (e) { console.error(e); }
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    try {
      await api.post("/notes", {
        title: newTitle,
        content: newContent,
        type: "GENERAL",
      });
      setNewTitle("");
      setNewContent("");
      fetchData();
    } catch (e) { console.error(e); }
  }

  async function deleteNote(id: number) {
    try {
      await api.delete(`/notes/${id}`);
      fetchData();
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Notes & Ideas</h1>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <form onSubmit={addNote} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <input 
              type="text" 
              placeholder="Note Title..." 
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              style={{ fontSize: '1.2rem', fontWeight: 600, border: 'none', borderBottom: '1px solid var(--border-color)', borderRadius: '0' }}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <textarea 
              placeholder="Start writing..." 
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              rows={5}
              style={{ resize: 'vertical', border: 'none', background: 'transparent' }}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="primary">
              <Plus size={18} /> Save Note
            </button>
          </div>
        </form>
      </div>

      <div className="grid-3">
        {data.map((n: any) => (
          <div key={n.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--accent-secondary)' }}>{n.title}</h3>
              <button onClick={() => deleteNote(n.id)} style={{ padding: '0.4rem', color: 'var(--accent-danger)', background: 'transparent', border: 'none' }}>
                <Trash2 size={16} />
              </button>
            </div>
            <p style={{ color: 'var(--text-primary)', whiteSpace: 'pre-wrap', flex: 1, lineHeight: '1.7', fontSize: '0.95rem' }}>{n.content}</p>
          </div>
        ))}
        {data.length === 0 && (
          <p style={{ color: 'var(--text-secondary)', gridColumn: 'span 3' }}>No notes yet. Capture your ideas above.</p>
        )}
      </div>
    </div>
  );
}
