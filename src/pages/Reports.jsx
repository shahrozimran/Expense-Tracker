import { useState, useMemo } from 'react';
import { getYear } from 'date-fns';
import { format } from 'date-fns';
import { useExpenseStore, filterExpenses, computeSummary } from '../store/expenseStore';
import { formatCurrency, formatMonth } from '../utils/formatters';
import { getCategoryMeta } from '../utils/categories';
import SpendingByCategory from '../components/charts/SpendingByCategory';
import MonthlyTrend       from '../components/charts/MonthlyTrend';
import DailyBreakdown     from '../components/charts/DailyBreakdown';

export default function Reports() {
  const allExpenses = useExpenseStore(s => s.allExpenses);
  const categories  = useExpenseStore(s => s.categories);

  const [view,          setView]          = useState('monthly');
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [selectedYear,  setSelectedYear]  = useState(String(getYear(new Date())));

  // Filter client-side from the in-memory store
  const filtered = useMemo(() => {
    return view === 'monthly'
      ? filterExpenses(allExpenses, { month: selectedMonth })
      : filterExpenses(allExpenses, { year: selectedYear });
  }, [allExpenses, view, selectedMonth, selectedYear]);

  const summary = useMemo(() => computeSummary(filtered), [filtered]);

  // For the category breakdown table
  const catTableData = Object.entries(summary.byCategory)
    .sort(([, a], [, b]) => b - a)
    .map(([name, amount]) => ({ name, amount, meta: getCategoryMeta(name, categories) }));



  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Deep dive into your spending patterns</p>
        </div>

        <div className="reports-filter-wrapper">
          {/* Monthly / Yearly toggle */}
          <div style={{
            display: 'flex',
            background: 'var(--bg-secondary)',
            borderRadius: 8,
            border: '1px solid var(--border)',
            overflow: 'hidden',
          }}>
            {['monthly', 'yearly'].map(v => (
              <button
                key={v}
                className={`btn btn-sm ${view === v ? 'btn-primary' : 'btn-ghost'}`}
                style={{ borderRadius: 0 }}
                onClick={() => setView(v)}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>

          {view === 'monthly' ? (
            <input
              type="month"
              className="input"
              style={{ width: 160 }}
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
            />
          ) : (
            <select
              className="input"
              style={{ width: 120 }}
              value={selectedYear}
              onChange={e => setSelectedYear(e.target.value)}
            >
              {[0, 1, 2, 3].map(offset => {
                const y = String(getYear(new Date()) - offset);
                return <option key={y} value={y}>{y}</option>;
              })}
            </select>
          )}
        </div>
      </div>

      {/* Period summary card */}
      <div className="card" style={{ marginBottom: 24, padding: '16px 24px' }}>
        <div className="flex-between">
          <div>
            <div className="card-title" style={{ margin: 0 }}>
              {view === 'monthly' ? formatMonth(selectedMonth) : `Year ${selectedYear}`}
            </div>
            <div className="stat-value text-red" style={{ fontSize: '2.2rem', marginTop: 4 }}>
              {formatCurrency(summary.total)}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="card-title">Transactions</div>
            <div className="stat-value">{summary.count}</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-title">By Category</div>
          <SpendingByCategory data={summary.byCategory} />
        </div>
        <div className="card">
          <div className="card-title">{view === 'monthly' ? 'Daily Breakdown' : 'Monthly Trend'}</div>
          {view === 'monthly'
            ? <DailyBreakdown data={summary.byDay} />
            : <MonthlyTrend data={summary.byMonth} />
          }
        </div>
      </div>

      {/* Category breakdown table */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: 16 }}>Category Breakdown</div>
        {catTableData.length === 0 ? (
          <div className="empty-state" style={{ padding: '30px 0' }}>
            <div className="empty-state-icon">📊</div>
            <p>No data for this period.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {catTableData.map(({ name, amount, meta }) => {
              const pct = summary.total > 0 ? Math.round((amount / summary.total) * 100) : 0;
              return (
                <div key={name}>
                  <div className="flex-between" style={{ marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: '1.2rem' }}>{meta.icon}</span>
                      <span style={{ fontWeight: 500 }}>{name}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                      <span className="text-muted text-sm">{pct}%</span>
                      <span className="font-mono font-bold">{formatCurrency(amount)}</span>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: meta.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
