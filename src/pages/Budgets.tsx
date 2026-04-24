import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, Trash2 } from "lucide-react";

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [categoryName, setCategoryName] = useState("");
  
  const [budgetAmount, setBudgetAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");

  async function fetchData() {
    try {
      const [resB, resC] = await Promise.all([
        api.get("/budgets"),
        api.get("/categories")
      ]);
      setBudgets(resB.data);
      setCategories(resC.data);
      if (resC.data.length > 0 && !categoryId) {
        setCategoryId(resC.data[0].id.toString());
      }
    } catch (e) { console.error(e); }
  }

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryName.trim()) return;
    try {
      await api.post("/categories", { name: categoryName });
      setCategoryName("");
      fetchData();
    } catch (e) { console.error(e); }
  }

  async function addBudget(e: React.FormEvent) {
    e.preventDefault();
    if (!budgetAmount || !categoryId) return;
    try {
      await api.post("/budgets", {
        categoryId: parseInt(categoryId),
        amount: parseFloat(budgetAmount),
      });
      setBudgetAmount("");
      fetchData();
    } catch (e) { console.error(e); }
  }

  async function deleteBudget(id: number) {
    try {
      await api.delete(`/budgets/${id}`);
      fetchData();
    } catch (e) { console.error(e); }
  }

  async function deleteCategory(id: number) {
    try {
      await api.delete(`/categories/${id}`);
      fetchData();
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Budgets & Categories</h1>
      </div>

      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        <div className="glass-panel">
          <h3 style={{ marginBottom: '1rem' }}>Create Category</h3>
          <form onSubmit={addCategory} style={{ display: 'flex', gap: '1rem' }}>
            <input 
              type="text" 
              placeholder="e.g. Dining Out" 
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              required
            />
            <button type="submit" className="primary">
              <Plus size={18} /> Add
            </button>
          </form>
          
          <div style={{ marginTop: '1.5rem' }}>
            {categories.map((c: any) => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <span>{c.name}</span>
                <button onClick={() => deleteCategory(c.id)} style={{ padding: 0, color: 'var(--accent-danger)', background: 'transparent', border: 'none' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel">
          <h3 style={{ marginBottom: '1rem' }}>Set Budget</h3>
          <form onSubmit={addBudget} className="grid-2">
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label>Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                {categories.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label>Amount Limit</label>
              <input 
                type="number" 
                step="0.01"
                min="0"
                placeholder="0.00" 
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="primary" style={{ gridColumn: 'span 2' }} disabled={categories.length === 0}>
              <Plus size={18} /> Save Budget
            </button>
          </form>
          {categories.length === 0 && (
            <p style={{ color: 'var(--accent-warning)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              * Create a category first.
            </p>
          )}
        </div>
      </div>

      <div className="grid-3">
        {budgets.map((b: any) => {
          const cat = categories.find((c: any) => c.id === b.categoryId);
          return (
            <div key={b.id} className="glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>{cat ? (cat as any).name : `Cat ID: ${b.categoryId}`}</h3>
                <button onClick={() => deleteBudget(b.id)} style={{ padding: '0.4rem', color: 'var(--accent-danger)', background: 'transparent', border: 'none' }}>
                  <Trash2 size={16} />
                </button>
              </div>
              <p style={{ fontSize: '2rem', fontWeight: 700, marginTop: '1rem', color: 'var(--accent-warning)' }}>
                ${b.amount.toFixed(2)} <span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--text-secondary)' }}>limit</span>
              </p>
            </div>
          );
        })}
        {budgets.length === 0 && (
          <p style={{ color: 'var(--text-secondary)', gridColumn: 'span 3' }}>No budgets set.</p>
        )}
      </div>
    </div>
  );
}
