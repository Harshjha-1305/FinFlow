import React from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, LineElement, PointElement, Filler, Tooltip,
} from 'chart.js';
import { useApp } from '../context/AppContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Filler, Tooltip);

const fmt = (n) => '₹' + Math.abs(n).toLocaleString('en-IN');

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

export default function Insights() {
  const { transactions, totalIncome, totalExpenses } = useApp();

  const expenses = transactions.filter(t => t.type === 'expense');
  const catMap   = {};
  expenses.forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });
  const sorted   = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
  const topCat   = sorted[0] || ['None', 0];

  const monthly  = getMonthlyData(transactions);
  const lastTwo  = monthly.slice(-2);
  const diff     = lastTwo.length === 2 ? lastTwo[1].exp - lastTwo[0].exp : 0;
  const savingsRate = totalIncome > 0
    ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1)
    : 0;

  const avgMonthlyExp = monthly.length
    ? Math.round(monthly.reduce((s, m) => s + m.exp, 0) / monthly.length)
    : 0;

  const labels = monthly.map(m => {
    const [y, mo] = m.month.split('-');
    return new Date(y, mo - 1).toLocaleString('en', { month: 'short' });
  });

  const axisOpts = {
    ticks: { color: '#6b7491' },
    grid:  { color: 'rgba(255,255,255,0.05)' },
  };

  const lineData = {
    labels,
    datasets: [
      {
        label: 'Income',
        data: monthly.map(m => m.inc),
        borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)',
        tension: 0.4, fill: true, pointBackgroundColor: '#22c55e', pointRadius: 4,
      },
      {
        label: 'Expenses',
        data: monthly.map(m => m.exp),
        borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)',
        tension: 0.4, fill: true, pointBackgroundColor: '#ef4444', pointRadius: 4,
      },
    ],
  };

  const colors  = ['#6366f1','#22c55e','#ef4444','#f59e0b','#3b82f6','#a78bfa','#ec4899','#14b8a6'];
  const cats    = sorted.map(([c]) => c);
  const barData = {
    labels: cats,
    datasets: [{
      data: sorted.map(([, v]) => v),
      backgroundColor: colors.slice(0, cats.length),
      borderRadius: 4,
    }],
  };

  const insightCards = [
    {
      icon: '🔥', bg: 'var(--red-bg)',
      title: 'Highest Spending',
      value: topCat[0],
      valueColor: 'var(--red)',
      desc: `${fmt(topCat[1])} · ${totalExpenses ? (topCat[1] / totalExpenses * 100).toFixed(1) : 0}% of expenses`,
      progress: totalExpenses ? (topCat[1] / totalExpenses * 100) : 0,
      progressColor: 'var(--red)',
    },
    {
      icon: '📊', bg: 'var(--amber-bg)',
      title: 'Monthly Change',
      value: `${diff > 0 ? '+' : '-'}${fmt(Math.abs(diff))}`,
      valueColor: diff > 0 ? 'var(--red)' : 'var(--green)',
      desc: diff > 0 ? 'Expenses increased vs last month' : 'Expenses decreased vs last month',
      progress: null,
    },
    {
      icon: '💰', bg: 'var(--green-bg)',
      title: 'Savings Rate',
      value: `${savingsRate}%`,
      valueColor: 'var(--green)',
      desc: savingsRate > 20 ? 'Excellent savings habit!' : savingsRate > 10 ? 'Decent — aim for 20%+' : 'Try to save more',
      progress: Math.min(savingsRate, 100),
      progressColor: 'var(--green)',
    },
    {
      icon: '📅', bg: 'var(--blue-bg)',
      title: 'Avg Monthly Expense',
      value: fmt(avgMonthlyExp),
      valueColor: 'var(--blue)',
      desc: `Across ${monthly.length} month${monthly.length !== 1 ? 's' : ''} of data`,
      progress: null,
    },
  ];

  return (
    <div className="page-enter">
      {/* Top bar */}
      <div className="topbar">
        <div>
          <div className="page-title">Insights</div>
          <div className="page-sub">Smart analysis of your finances</div>
        </div>
      </div>

      {/* Insight cards — 4 across */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
        {insightCards.map(c => (
          <div className="insight-card" key={c.title}>
            <div className="insight-icon" style={{ background: c.bg }}>{c.icon}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text3)', marginBottom: 4 }}>{c.title}</div>
            <div className="insight-val" style={{ color: c.valueColor }}>{c.value}</div>
            <div className="insight-desc">{c.desc}</div>
            {c.progress !== null && (
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${c.progress}%`, background: c.progressColor }} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-row">
        <div className="chart-card">
          <div className="chart-title">Monthly Comparison</div>
          <div className="chart-sub">Income vs expenses over time</div>
          <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
            {['Income','Expenses'].map((l, i) => (
              <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text2)' }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: i === 0 ? '#22c55e' : '#ef4444' }} />
                {l}
              </span>
            ))}
          </div>
          <div style={{ position: 'relative', height: 240 }}>
            <Line
              data={lineData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: axisOpts,
                  y: { ...axisOpts, ticks: { color: '#6b7491', callback: v => '₹' + v.toLocaleString('en-IN') } },
                },
              }}
            />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-title">Category Breakdown</div>
          <div className="chart-sub">Spending by category</div>
          <div style={{ position: 'relative', height: 240 }}>
            <Bar
              data={barData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: { legend: { display: false } },
                scales: {
                  x: { ...axisOpts, ticks: { color: '#6b7491', callback: v => '₹' + v.toLocaleString('en-IN') } },
                  y: { ticks: { color: '#9ba3bc' }, grid: { display: false } },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Category detail bars */}
      <div className="chart-card" style={{ marginBottom: 28 }}>
        <div className="chart-title" style={{ marginBottom: 16 }}>Category Details</div>
        {sorted.length ? sorted.map(([cat, amt], i) => (
          <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: colors[i % colors.length], flexShrink: 0 }} />
            <div style={{ width: 110, fontSize: 13, color: 'var(--text2)', flexShrink: 0 }}>{cat}</div>
            <div style={{ flex: 1, height: 8, background: 'var(--bg4)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${totalExpenses ? (amt / totalExpenses * 100) : 0}%`,
                background: colors[i % colors.length],
                borderRadius: 4,
                transition: 'width 0.8s ease',
              }} />
            </div>
            <div style={{ width: 90, textAlign: 'right', fontSize: 13, fontFamily: 'monospace', color: 'var(--text)' }}>{fmt(amt)}</div>
            <div style={{ width: 36, textAlign: 'right', fontSize: 11, color: 'var(--text3)' }}>
              {totalExpenses ? (amt / totalExpenses * 100).toFixed(0) : 0}%
            </div>
          </div>
        )) : (
          <div className="empty"><div>No expense data yet</div></div>
        )}
      </div>
    </div>
  );
}