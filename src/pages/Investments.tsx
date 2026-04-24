import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, Trash2 } from "lucide-react";

export default function Investments() {
  const [data, setData] = useState([]);
  
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  async function fetchData() {
    try {
      const res = await api.get("/investments");
      setData(res.data);
    } catch (e) { console.error(e); }
  }

  async function addInvestment(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !quantity || !price) return;
    try {
      await api.post("/investments", {
        name: name.toUpperCase(),
        quantity: parseFloat(quantity),
        price: parseFloat(price),
      });
      setName("");
      setQuantity("");
      setPrice("");
      fetchData();
    } catch (e) { console.error(e); }
  }

  async function deleteInvestment(id: number) {
    try {
      await api.delete(`/investments/${id}`);
      fetchData();
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const totalPortfolioValue = data.reduce((acc: number, curr: any) => acc + (curr.quantity * curr.price), 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Investments</h1>
        <div style={{ textAlign: 'right' }}>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Total Value</p>
          <h2 style={{ margin: 0, color: 'var(--accent-primary)', fontSize: '2rem' }}>${totalPortfolioValue.toFixed(2)}</h2>
        </div>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <form onSubmit={addInvestment} className="grid-4" style={{ alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Asset Symbol / Name</label>
            <input 
              type="text" 
              placeholder="e.g. AAPL, BTC" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Quantity</label>
            <input 
              type="number" 
              step="any"
              min="0"
              placeholder="0.00" 
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Buy Price ($)</label>
            <input 
              type="number" 
              step="0.01"
              min="0"
              placeholder="0.00" 
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="primary" style={{ height: '44px' }}>
            <Plus size={18} /> Add Asset
          </button>
        </form>
      </div>

      <div className="grid-3">
        {data.map((i: any) => (
          <div key={i.id} className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{i.name}</h3>
              <button onClick={() => deleteInvestment(i.id)} style={{ padding: '0.4rem', color: 'var(--accent-danger)', background: 'transparent', border: 'none' }}>
                <Trash2 size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', color: 'var(--text-secondary)' }}>
              <span>Quantity: {i.quantity}</span>
              <span>Avg Price: ${i.price.toFixed(2)}</span>
            </div>
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 500 }}>Value</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                ${(i.quantity * i.price).toFixed(2)}
              </span>
            </div>
          </div>
        ))}
        {data.length === 0 && (
          <p style={{ color: 'var(--text-secondary)', gridColumn: 'span 3' }}>No investments tracked yet.</p>
        )}
      </div>
    </div>
  );
}
