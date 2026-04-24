import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useFeatureLog } from "@/hooks/useFeatureLog";
import { Plus, Trash2, Edit2, Filter, Save } from "lucide-react";

export default function Transactions() {
  const [data, setData] = useState([]);
  const [accounts, setAccounts] = useState([]);
  
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("EXPENSE");
  const [description, setDescription] = useState("");
  const [accountId, setAccountId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [editId, setEditId] = useState<number | null>(null);

  const [filterType, setFilterType] = useState("ALL");
  const [search, setSearch] = useState("");
  
  const log = useFeatureLog();

  async function fetchData() {
    try {
      const [resTx, resAcc] = await Promise.all([
        api.get("/transactions"),
        api.get("/accounts")
      ]);
      setData(resTx.data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setAccounts(resAcc.data);
      if (resAcc.data.length > 0 && !accountId) {
        setAccountId(resAcc.data[0].id.toString());
      }
    } catch (e) { console.error(e); }
  }

  async function saveTransaction(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || !accountId) return;

    try {
      const payload = {
        amount: parseFloat(amount),
        type,
        description,
        date: new Date(date),
        accountId: parseInt(accountId),
      };

      if (editId) {
        await api.put(`/transactions/${editId}`, payload);
        setEditId(null);
      } else {
        await api.post("/transactions", payload);
      }
      
      setAmount("");
      setDescription("");
      fetchData();
    } catch (e) { console.error(e); }
  }

  function startEdit(t: any) {
    setEditId(t.id);
    setAmount(t.amount.toString());
    setType(t.type);
    setDescription(t.description || "");
    setAccountId(t.accountId.toString());
    setDate(new Date(t.date).toISOString().split('T')[0]);
  }

  async function deleteTransaction(id: number) {
    try {
      await api.delete(`/transactions/${id}`);
      fetchData();
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchData();
    log("ID_TRANSACTION_LEDGER");
  }, []);

  const filteredData = data.filter((t: any) => {
    const matchType = filterType === "ALL" || t.type === filterType;
    const matchSearch = t.description?.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Transactions</h1>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {editId ? <Edit2 size={18} /> : <Plus size={18} />} 
          {editId ? "Edit Transaction" : "New Transaction"}
        </h3>
        <form onSubmit={saveTransaction} className="grid-3" style={{ alignItems: 'flex-end', gridTemplateColumns: 'repeat(5, 1fr) auto' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Description</label>
            <input type="text" placeholder="e.g. Groceries" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Amount</label>
            <input type="number" step="0.01" min="0" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Account</label>
            <select value={accountId} onChange={(e) => setAccountId(e.target.value)} required>
              {accounts.map((a: any) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="primary" style={{ height: '44px' }} disabled={accounts.length === 0}>
            {editId ? <><Save size={18} /> Update</> : <><Plus size={18} /> Add</>}
          </button>
          {editId && (
            <button type="button" onClick={() => { setEditId(null); setAmount(""); setDescription(""); }} style={{ height: '44px', marginLeft: '0.5rem' }}>
              Cancel
            </button>
          )}
        </form>
        {accounts.length === 0 && (
          <p style={{ color: 'var(--accent-warning)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
            * You must create an account first before adding transactions.
          </p>
        )}
      </div>

      <div className="glass-panel" style={{ marginBottom: '1rem', padding: '1rem 1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <Filter size={18} color="var(--text-secondary)" />
        <input 
          type="text" 
          placeholder="Search transactions..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          style={{ maxWidth: '300px' }}
        />
        <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ maxWidth: '200px' }}>
          <option value="ALL">All Types</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>
      </div>

      <div className="glass-panel">
        <table className="glass-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Account</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No transactions found.</td>
              </tr>
            )}
            {filteredData.map((t: any) => {
              const acc = accounts.find((a: any) => a.id === t.accountId);
              return (
                <tr key={t.id}>
                  <td>{new Date(t.date).toLocaleDateString()}</td>
                  <td>{t.description || "-"}</td>
                  <td>{acc ? (acc as any).name : `ID: ${t.accountId}`}</td>
                  <td>
                    <span className={`badge ${t.type === 'EXPENSE' ? 'high' : 'done'}`}>
                      {t.type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, color: t.type === 'EXPENSE' ? 'var(--text-primary)' : 'var(--accent-success)' }}>
                    ${t.amount.toFixed(2)}
                  </td>
                  <td>
                    <button onClick={() => startEdit(t)} style={{ padding: '0.4rem', background: 'transparent', border: 'none', color: 'var(--accent-secondary)' }}>
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => deleteTransaction(t.id)} style={{ padding: '0.4rem', background: 'transparent', border: 'none', color: 'var(--accent-danger)' }}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
