import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['Food', 'Salary', 'Shopping', 'Transport', 'Entertainment', 'Health', 'Utilities', 'Freelance', 'Other'];

export default function TransactionModal({ editData, onClose }) {
  const { addTransaction, updateTransaction } = useApp();
  const [form, setForm] = useState({
    desc: '', amount: '', type: 'expense', category: 'Food',
    date: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    if (editData) setForm({ ...editData, amount: String(editData.amount) });
  }, [editData]);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSave = () => {
    if (!form.desc.trim() || !form.amount || !form.date) {
      alert('Please fill all fields'); return;
    }
    const payload = { ...form, amount: parseFloat(form.amount) };
    if (editData) updateTransaction(editData.id, payload);
    else addTransaction(payload);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{editData ? 'Edit Transaction' : 'Add Transaction'}</div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <input className="form-input" value={form.desc} onChange={set('desc')} placeholder="e.g. Netflix subscription" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input className="form-input" type="number" value={form.amount} onChange={set('amount')} placeholder="0.00" />
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-input" value={form.type} onChange={set('type')}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-input" value={form.category} onChange={set('category')}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-input" type="date" value={form.date} onChange={set('date')} />
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-accent" onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
}