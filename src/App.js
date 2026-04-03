// src/App.js
import React, { useState } from 'react';
import './index.css';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import TransactionModal from './components/TransactionModal';
import LoadingScreen from './components/LoadingScreen';
import SavingToast from './components/SavingToast';
import Overview from './pages/Overview';
import Transactions from './pages/Transactions';
import Insights from './pages/Insights';

function Dashboard() {
  const { activeTab, loading, saving, error, loadTransactions } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editData,  setEditData]  = useState(null);

  const openAdd   = ()    => { setEditData(null); setModalOpen(true); };
  const openEdit  = (txn) => { setEditData(txn);  setModalOpen(true); };
  const closeModal = ()   => { setModalOpen(false); setEditData(null); };

  if (loading) return <LoadingScreen />;

  if (error) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: 16 }}>
      <div style={{ color: 'var(--red)', fontSize: 15 }}>{error}</div>
      <button className="btn btn-accent" onClick={loadTransactions}>Retry</button>
    </div>
  );

  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        {activeTab === 'overview'     && <Overview     onAddClick={openAdd} />}
        {activeTab === 'transactions' && <Transactions onAddClick={openAdd} onEditClick={openEdit} />}
        {activeTab === 'insights'     && <Insights />}
      </main>
      {modalOpen && <TransactionModal editData={editData} onClose={closeModal} />}
      <SavingToast visible={saving} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}