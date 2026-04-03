import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { mockApi } from '../api/mockApi';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [saving,  setSaving]            = useState(false);
  const [error,   setError]             = useState(null);

  const [role,      setRole]      = useState('admin');
  const [activeTab, setActiveTab] = useState('overview');

  const [dateFrom, setDateFrom] = useState('');
  const [dateTo,   setDateTo]   = useState('');

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await mockApi.fetchTransactions();
      setTransactions(data);
    } catch (e) {
      setError('Failed to load transactions. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadTransactions(); }, [loadTransactions]);

  useEffect(() => {
    if (!loading) {
      try { localStorage.setItem('finflow_transactions', JSON.stringify(transactions)); }
      catch {}
    }
  }, [transactions, loading]);

  const addTransaction = async (txn) => {
    setSaving(true);
    try {
      const created = await mockApi.createTransaction(txn);
      setTransactions(prev => [...prev, created]);
    } finally { setSaving(false); }
  };

  const updateTransaction = async (id, updates) => {
    setSaving(true);
    try {
      await mockApi.updateTransaction(id, updates);
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    } finally { setSaving(false); }
  };

  const deleteTransaction = async (id) => {
    setSaving(true);
    try {
      await mockApi.deleteTransaction(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
    } finally { setSaving(false); }
  };

  const resetData = async () => {
    localStorage.removeItem('finflow_transactions');
    await loadTransactions();
  };

  const totalIncome   = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalBalance  = totalIncome - totalExpenses;

  return (
    <AppContext.Provider value={{
      transactions, loading, saving, error,
      addTransaction, updateTransaction, deleteTransaction, resetData,
      loadTransactions,
      role, setRole,
      activeTab, setActiveTab,
      totalIncome, totalExpenses, totalBalance,
      dateFrom, setDateFrom,
      dateTo,   setDateTo,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);