import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const fmt     = (n) => '₹' + Math.abs(n).toLocaleString('en-IN');
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

function groupByMonthFn(txns) {
  const groups = {};
  txns.forEach(t => {
    const key = t.date.slice(0, 7);
    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  });
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
}

export default function Transactions({ onAddClick, onEditClick }) {
  const {
    transactions, deleteTransaction, role, resetData,
    dateFrom, setDateFrom, dateTo, setDateTo,
  } = useApp();

  const [search,       setSearch]       = useState('');
  const [typeF,        setTypeF]        = useState('all');
  const [catF,         setCatF]         = useState('all');
  const [sortField,    setSortField]    = useState('date');
  const [sortDir,      setSortDir]      = useState(-1);
  const [groupByMonth, setGroupByMonth] = useState(false);

  const cats = [...new Set(transactions.map(t => t.category))];

  // Apply all filters
  let filtered = [...transactions];
  if (typeF   !== 'all') filtered = filtered.filter(t => t.type === typeF);
  if (catF    !== 'all') filtered = filtered.filter(t => t.category === catF);
  if (dateFrom)          filtered = filtered.filter(t => t.date >= dateFrom);
  if (dateTo)            filtered = filtered.filter(t => t.date <= dateTo);
  if (search)            filtered = filtered.filter(t =>
    t.desc.toLowerCase().includes(search.toLowerCase()) ||
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  // Sort
  filtered.sort((a, b) => {
    let av = a[sortField], bv = b[sortField];
    if (sortField === 'amount') { av = Number(av); bv = Number(bv); }
    if (sortField === 'date')   { av = new Date(av); bv = new Date(bv); }
    return av > bv ? sortDir : -sortDir;
  });

  const setSort = (field) => {
    if (sortField === field) setSortDir(d => d * -1);
    else { setSortField(field); setSortDir(-1); }
  };

  const SortIcon = ({ field }) => (
    <span style={{ fontSize: 10, color: sortField === field ? 'var(--accent2)' : 'var(--text3)', marginLeft: 4 }}>
      {sortField === field ? (sortDir === 1 ? '▲' : '▼') : '↕'}
    </span>
  );

  const exportCSV = () => {
    const rows = [
      ['Date', 'Description', 'Category', 'Type', 'Amount'],
      ...filtered.map(t => [t.date, t.desc, t.category, t.type, t.amount]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a   = document.createElement('a');
    a.href     = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'transactions.csv';
    a.click();
  };

  const TxnRow = ({ t }) => (
    <tr key={t.id}>
      <td style={{ color: 'var(--text3)', fontSize: 12 }}>{fmtDate(t.date)}</td>
      <td style={{ fontWeight: 500 }}>{t.desc}</td>
      <td><span className="badge badge-cat">{t.category}</span></td>
      <td><span className={`badge ${t.type === 'income' ? 'badge-income' : 'badge-expense'}`}>{t.type}</span></td>
      <td className={t.type === 'income' ? 'amount-pos' : 'amount-neg'}>
        {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
      </td>
      {role === 'admin' && (
        <td>
          <button className="btn btn-sm" onClick={() => onEditClick(t)} style={{ marginRight: 6 }}>Edit</button>
          <button className="btn btn-sm btn-danger" onClick={() => deleteTransaction(t.id)}>Del</button>
        </td>
      )}
    </tr>
  );

  const TableHead = () => (
    <thead>
      <tr>
        <th onClick={() => setSort('date')}     style={{ cursor: 'pointer' }}>Date      <SortIcon field="date"     /></th>
        <th>Description</th>
        <th onClick={() => setSort('category')} style={{ cursor: 'pointer' }}>Category  <SortIcon field="category" /></th>
        <th>Type</th>
        <th onClick={() => setSort('amount')}   style={{ cursor: 'pointer' }}>Amount    <SortIcon field="amount"   /></th>
        {role === 'admin' && <th>Actions</th>}
      </tr>
    </thead>
  );

  return (
    <div className="page-enter">
      {/* Top bar */}
      <div className="topbar">
        <div>
          <div className="page-title">Transactions</div>
          <div className="page-sub">{filtered.length} of {transactions.length} records</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {role === 'admin' && (
            <button className="btn btn-accent" onClick={onAddClick}>+ Add Transaction</button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="filters">
        <input
          className="filter-input"
          placeholder="Search transactions..."
          style={{ width: 200 }}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="filter-input" value={typeF} onChange={e => setTypeF(e.target.value)}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select className="filter-input" value={catF} onChange={e => setCatF(e.target.value)}>
          <option value="all">All Categories</option>
          {cats.map(c => <option key={c}>{c}</option>)}
        </select>
        <input className="filter-input" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} title="From date" />
        <input className="filter-input" type="date" value={dateTo}   onChange={e => setDateTo(e.target.value)}   title="To date"   />
        {(dateFrom || dateTo) && (
          <button className="btn btn-sm" onClick={() => { setDateFrom(''); setDateTo(''); }}>Clear Dates</button>
        )}
        <button
          className={`btn btn-sm ${groupByMonth ? 'btn-accent' : ''}`}
          onClick={() => setGroupByMonth(g => !g)}
        >
          Group by Month
        </button>
        <button className="btn btn-sm" onClick={exportCSV}>Export CSV</button>
        {role === 'admin' && (
          <button
            className="btn btn-sm btn-danger"
            onClick={() => window.confirm('Reset all data to defaults?') && resetData()}
          >
            Reset Data
          </button>
        )}
      </div>

      {/* Grouped view */}
      {groupByMonth ? (
        filtered.length ? (
          groupByMonthFn(filtered).map(([month, txns]) => {
            const [y, m] = month.split('-');
            const label    = new Date(y, m - 1).toLocaleString('en', { month: 'long', year: 'numeric' });
            const monthInc = txns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
            const monthExp = txns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
            const net      = monthInc - monthExp;
            return (
              <div key={month} style={{ marginBottom: 20, animation: 'fadeInUp 0.3s ease both' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 16px', background: 'var(--bg3)',
                  borderRadius: '10px 10px 0 0',
                  border: '1px solid var(--border)', borderBottom: 'none',
                }}>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{label}</span>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
                    <span className="amount-pos">+{fmt(monthInc)}</span>
                    <span className="amount-neg">-{fmt(monthExp)}</span>
                    <span style={{ color: net >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                      Net: {net >= 0 ? '+' : '-'}{fmt(Math.abs(net))}
                    </span>
                  </div>
                </div>
                <div className="table-wrap" style={{ borderRadius: '0 0 10px 10px' }}>
                  <table>
                    <TableHead />
                    <tbody>{txns.map(t => <TxnRow key={t.id} t={t} />)}</tbody>
                  </table>
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty"><div style={{ fontSize: 28, marginBottom: 8 }}>🔍</div><div>No transactions match your filters</div></div>
        )
      ) : (
        /* Flat view */
        <div className="table-wrap">
          {filtered.length ? (
            <table>
              <TableHead />
              <tbody>{filtered.map(t => <TxnRow key={t.id} t={t} />)}</tbody>
            </table>
          ) : (
            <div className="empty"><div style={{ fontSize: 28, marginBottom: 8 }}>🔍</div><div>No transactions match your filters</div></div>
          )}
        </div>
      )}
    </div>
  );
}