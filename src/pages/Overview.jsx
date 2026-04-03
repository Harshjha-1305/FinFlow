import React from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, ArcElement, Tooltip, Legend,
} from 'chart.js';
import { useApp } from '../context/AppContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const fmt     = (n) => '₹' + Math.abs(n).toLocaleString('en-IN');
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

function getMonthlyData(transactions) {
  const map = {};
  transactions.forEach(t => {
    const m = t.date.slice(0, 7);
    if (!map[m]) map[m] = { month: m, inc: 0, exp: 0 };
    if (t.type === 'income') map[m].inc += t.amount;
    else map[m].exp += t.amount;
  });
  return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
}

export default function Overview({ onAddClick }) {
  const { transactions, totalBalance, totalIncome, totalExpenses, role } = useApp();

  const savingsRate = totalIncome > 0
    ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1)
    : 0;

  const recent  = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const monthly = getMonthlyData(transactions);

  const barLabels = monthly.map(m => {
    const [y, mo] = m.month.split('-');
    return new Date(y, mo - 1).toLocaleString('en', { month: 'short', year: '2-digit' });
  });

  const barData = {
    labels: barLabels,
    datasets: [
      { label: 'Income',   data: monthly.map(m => m.inc), backgroundColor: 'rgba(34,197,94,0.75)',  borderRadius: 4 },
      { label: 'Expenses', data: monthly.map(m => m.exp), backgroundColor: 'rgba(239,68,68,0.75)',   borderRadius: 4 },
    ],
  };

  const catMap = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  });
  const cats   = Object.keys(catMap);
  const colors = ['#6366f1','#22c55e','#ef4444','#f59e0b','#3b82f6','#a78bfa','#ec4899','#14b8a6'];

  const pieData = {
    labels: cats,
    datasets: [{
      data: cats.map(c => catMap[c]),
      backgroundColor: colors.slice(0, cats.length),
      borderWidth: 0,
      hoverOffset: 6,
    }],
  };

  const axisOpts = {
    ticks: { color: '#6b7491' },
    grid:  { color: 'rgba(255,255,255,0.05)' },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: axisOpts,
      y: { ...axisOpts, ticks: { color: '#6b7491', callback: v => '₹' + v.toLocaleString('en-IN') } },
    },
  };

  const summaryCards = [
    { label: 'Total Balance',  value: fmt(totalBalance),  color: totalBalance >= 0 ? 'var(--green)' : 'var(--red)', trend: '▲ 8.2%', up: true,  note: 'vs last month' },
    { label: 'Total Income',   value: fmt(totalIncome),   color: 'var(--green)', trend: '▲ 12.4%', up: true,  note: 'this period'  },
    { label: 'Total Expenses', value: fmt(totalExpenses), color: 'var(--red)',   trend: '▼ 3.1%',  up: false, note: 'vs last month' },
    { label: 'Savings Rate',   value: `${savingsRate}%`,  color: 'var(--blue)',  trend: '▲ 5.0%',  up: true,  note: 'improving'    },
  ];

  return (
    <div className="page-enter">
      {/* Top bar */}
      <div className="topbar">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">Financial overview · 2025</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {role === 'admin' && (
            <button className="btn btn-accent" onClick={onAddClick}>+ Add Transaction</button>
          )}
          <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', padding: '6px 14px', borderRadius: 20, fontSize: 12, color: 'var(--text2)' }}>
            Mar 2025
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="cards">
        {summaryCards.map(c => (
          <div className="card" key={c.label}>
            <div className="card-label">{c.label}</div>
            <div className="card-value" style={{ color: c.color }}>{c.value}</div>
            <div className="card-sub">
              <span className={c.up ? 'up' : 'down'}>{c.trend}</span>
              <span>{c.note}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="charts-row">
        {/* Bar chart */}
        <div className="chart-card">
          <div className="chart-title">Balance Trend</div>
          <div className="chart-sub">Monthly income vs expenses</div>
          <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
            {['Income','Expenses'].map((l, i) => (
              <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text2)' }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: i === 0 ? '#22c55e' : '#ef4444' }} />
                {l}
              </span>
            ))}
          </div>
          <div style={{ position: 'relative', height: 220 }}>
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

        {/* Donut chart */}
        <div className="chart-card">
          <div className="chart-title">Spending Breakdown</div>
          <div className="chart-sub">By category</div>
          <div style={{ position: 'relative', height: 190 }}>
            <Doughnut
              data={pieData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                  legend: { display: false },
                  tooltip: { callbacks: { label: ctx => `${ctx.label}: ₹${ctx.raw.toLocaleString('en-IN')}` } },
                },
              }}
            />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {cats.map((c, i) => (
              <span key={c} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text2)' }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: colors[i] }} />
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      <div className="chart-card" style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <div className="chart-title">Recent Transactions</div>
            <div className="chart-sub" style={{ marginBottom: 0 }}>Last 5 entries</div>
          </div>
          <button className="btn btn-sm" onClick={() => {}}>View All</button>
        </div>
        {recent.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recent.map(t => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 500 }}>{t.desc}</td>
                    <td><span className="badge badge-cat">{t.category}</span></td>
                    <td style={{ color: 'var(--text3)', fontSize: 12 }}>{fmtDate(t.date)}</td>
                    <td className={t.type === 'income' ? 'amount-pos' : 'amount-neg'}>
                      {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <div style={{ fontSize: 28, marginBottom: 8 }}>📭</div>
            <div>No transactions yet. Add one to get started.</div>
          </div>
        )}
      </div>
    </div>
  );
}