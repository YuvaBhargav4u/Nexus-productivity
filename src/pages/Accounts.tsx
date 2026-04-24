import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, Trash2, ArrowRight } from "lucide-react";

export default function Accounts() {
  const [data, setData] = useState([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("BANK");
  const [balance, setBalance] = useState("");

  const [transferAmount, setTransferAmount] = useState("");
  const [fromAccount, setFromAccount] = useState("");
  const [toAccount, setToAccount] = useState("");

  async function fetchData() {
    try {
      const res = await api.get("/accounts");
      setData(res.data);
    } catch (e) { console.error(e); }
  }

  async function addAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || balance === "") return;

    try {
      await api.post("/accounts", {
        name,
        type,
        balance: parseFloat(balance),
      });
      setName("");
      setType("BANK");
      setBalance("");
      fetchData();
    } catch (e) { console.error(e); }
  }

  async function deleteAccount(id: number) {
    try {
      await api.delete(`/accounts/${id}`);
      fetchData();
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    if (!transferAmount || !fromAccount || !toAccount || fromAccount === toAccount) return;
    try {
      await api.post("/transactions", {
        amount: parseFloat(transferAmount),
        type: "EXPENSE",
        description: "Transfer Out",
        date: new Date().toISOString(),
        accountId: parseInt(fromAccount)
      });
      await api.post("/transactions", {
        amount: parseFloat(transferAmount),
        type: "INCOME",
        description: "Transfer In",
        date: new Date().toISOString(),
        accountId: parseInt(toAccount)
      });
      setTransferAmount("");
      fetchData();
    } catch (e) { console.error(e); }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Accounts</h1>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <form onSubmit={addAccount} className="grid-4" style={{ alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Account Name</label>
            <input 
              type="text" 
              placeholder="e.g. Chase Checking" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Account Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="BANK">Bank</option>
              <option value="CASH">Cash</option>
              <option value="CREDIT">Credit Card</option>
              <option value="INVESTMENT">Investment</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Initial Balance</label>
            <input 
              type="number" 
              step="0.01"
              placeholder="0.00" 
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="primary" style={{ height: '44px' }}>
            <Plus size={18} /> Add Account
          </button>
        </form>
      </div>

      {data.length > 1 && (
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowRight size={18} /> Transfer Funds
        </h3>
        <form onSubmit={handleTransfer} className="grid-4" style={{ alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>From</label>
            <select value={fromAccount} onChange={e => setFromAccount(e.target.value)} required>
              <option value="">Select Account</option>
              {data.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>To</label>
            <select value={toAccount} onChange={e => setToAccount(e.target.value)} required>
              <option value="">Select Account</option>
              {data.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Amount</label>
            <input type="number" step="0.01" min="0" value={transferAmount} onChange={e => setTransferAmount(e.target.value)} required />
          </div>
          <button type="submit" className="primary" style={{ height: '44px' }}>
            Transfer
          </button>
        </form>
      </div>
      )}

      <div className="grid-3">
        {data.map((a: any) => (
          <div key={a.id} className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{a.name}</h3>
              <button onClick={() => deleteAccount(a.id)} style={{ padding: '0.4rem', color: 'var(--accent-danger)', background: 'transparent', border: 'none' }}>
                <Trash2 size={16} />
              </button>
            </div>
            <span className="badge todo" style={{ marginTop: '0.5rem', display: 'inline-block' }}>{a.type}</span>
            <p style={{ fontSize: '2rem', fontWeight: 700, marginTop: '1rem', color: a.balance < 0 ? 'var(--accent-danger)' : 'var(--text-primary)' }}>
              ${a.balance.toFixed(2)}
            </p>
          </div>
        ))}
        {data.length === 0 && (
          <div style={{ gridColumn: 'span 3', color: 'var(--text-secondary)' }}>
            No accounts yet. Add one above to start tracking!
          </div>
        )}
      </div>
    </div>
  );
}
