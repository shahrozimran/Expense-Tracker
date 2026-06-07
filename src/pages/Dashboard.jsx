import { useEffect, useState, useMemo } from 'react';
import { AlertTriangle, TrendingUp, ShoppingBag, Calendar, CreditCard, LogOut } from 'lucide-react';
import { useExpenseStore, filterExpenses, computeSummary } from '../store/expenseStore';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';
import { fetchWeeklyBudget } from '../api/sheetsApi';
import { formatCurrency, getCurrentMonth, getCurrentYear, getWeekKey, getWeekRange } from '../utils/formatters';
import { getCategoryMeta } from '../utils/categories';
import SpendingByCategory from '../components/charts/SpendingByCategory';
import DailyBreakdown     from '../components/charts/DailyBreakdown';
import MonthlyTrend       from '../components/charts/MonthlyTrend';
import ExpenseRow         from '../components/expenses/ExpenseRow';

const STAT_CARDS = [
  {
    key: 'month',
    label: 'This Month',
    icon: CreditCard,
    grad: 'linear-gradient(135deg, #7C3AED, #3B82F6)',
    glow: 'rgba(124,58,237,0.25)',
    bg:   'rgba(124,58,237,0.1)',
  },
  {
    key: 'avg',
    label: 'Avg / Day',
    icon: TrendingUp,
    grad: 'linear-gradient(135deg, #06B6D4, #3B82F6)',
    glow: 'rgba(6,182,212,0.25)',
    bg:   'rgba(6,182,212,0.1)',
  },
  {
    key: 'top',
    label: 'Top Category',
    icon: ShoppingBag,
    grad: 'linear-gradient(135deg, #EC4899, #7C3AED)',
    glow: 'rgba(236,72,153,0.25)',
    bg:   'rgba(236,72,153,0.1)',
  },
  {
    key: 'year',
    label: 'This Year',
    icon: Calendar,
    grad: 'linear-gradient(135deg, #10B981, #06B6D4)',
    glow: 'rgba(16,185,129,0.25)',
    bg:   'rgba(16,185,129,0.1)',
  },
];

export default function Dashboard() {
  const { allExpenses, loading, initialized, categories } = useExpenseStore();
  const { weeklyBudget: localBudget } = useSettingsStore();
  const logout = useAuthStore(s => s.logout);
  const username = useAuthStore(s => s.username);

  const [weekBudget, setWeekBudget] = useState(localBudget || 0);
  const month    = getCurrentMonth();
  const year     = getCurrentYear();
  const weekKey  = getWeekKey();
  const weekRange = getWeekRange();

  useEffect(() => {
    fetchWeeklyBudget(weekKey)
      .then(d => setWeekBudget(d.budget || localBudget || 0))
      .catch(() => setWeekBudget(localBudget || 0));
  }, []);

  const monthExpenses = useMemo(() => filterExpenses(allExpenses, { month }), [allExpenses, month]);
  const yearExpenses  = useMemo(() => filterExpenses(allExpenses, { year }),  [allExpenses, year]);
  const monthSummary  = useMemo(() => computeSummary(monthExpenses), [monthExpenses]);
  const yearSummary   = useMemo(() => computeSummary(yearExpenses),  [yearExpenses]);

  const weekSpent = useMemo(() =>
    allExpenses
      .filter(e => { const d = String(e.date); return d >= weekRange.startDate && d <= weekRange.endDate; })
      .reduce((s, e) => s + (parseFloat(e.amount) || 0), 0),
    [allExpenses, weekRange]
  );

  const topCategory = Object.entries(monthSummary.byCategory).sort(([,a],[,b]) => b-a)[0];
  const avgPerDay = useMemo(() => {
    const days = new Date(parseInt(month.split('-')[0]), parseInt(month.split('-')[1]), 0).getDate();
    return monthSummary.total / days;
  }, [monthSummary, month]);

  const weekPct    = weekBudget > 0 ? Math.min(100, Math.round((weekSpent / weekBudget) * 100)) : 0;
  const showWarn   = weekBudget > 0 && weekPct >= 80 && weekPct < 100;
  const showDanger = weekBudget > 0 && weekPct >= 100;
  const recent     = monthExpenses.slice(0, 5);
  const isLoading  = loading && !initialized;

  const statValues = {
    month: formatCurrency(monthSummary.total),
    avg:   formatCurrency(avgPerDay),
    top:   topCategory ? `${getCategoryMeta(topCategory[0], categories).icon} ${topCategory[0]}` : '—',
    year:  formatCurrency(yearSummary.total),
  };
  const statSubs = {
    month: `${monthSummary.count} transactions`,
    avg:   'Based on full month',
    top:   topCategory ? formatCurrency(topCategory[1]) : 'No data yet',
    year:  `${year} total spending`,
  };


  return (
    <div className="fade-in">

      {/* Dashboard Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
        <div>
          <h4 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Welcome back, <span style={{ color: 'var(--violet-light)' }}>{username || 'Admin'}</span></h4>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Here is your financial status overview</span>
        </div>
        <button
          onClick={logout}
          className="btn btn-secondary btn-sm"
          style={{ color: 'var(--rose)', borderColor: 'rgba(244,63,94,0.18)', gap: 6 }}
        >
          <LogOut size={13} />
          Logout
        </button>
      </div>

      {/* Alerts */}
      {showDanger && (
        <div className="budget-alert danger">
          <AlertTriangle size={16} />
          <div>
            <strong>Weekly budget exceeded!</strong>
            <span style={{ marginLeft: 8, opacity: 0.9 }}>
              {formatCurrency(weekSpent)} of {formatCurrency(weekBudget)} ({weekPct}%)
            </span>
          </div>
        </div>
      )}
      {showWarn && (
        <div className="budget-alert warning">
          <AlertTriangle size={16} />
          <div>
            <strong>Nearing weekly limit —</strong>
            <span style={{ marginLeft: 6, opacity: 0.9 }}>
              {formatCurrency(weekSpent)} of {formatCurrency(weekBudget)} ({weekPct}%)
            </span>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-4 stagger" style={{ marginBottom: 20 }}>
        {STAT_CARDS.map(({ key, label, icon: Icon, grad, glow, bg }) => (
          <div key={key} className="card slide-up" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div className="card-label">{label}</div>
              <div style={{
                width: 36, height: 36,
                borderRadius: 10,
                background: bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
                boxShadow: `0 4px 16px ${glow}`,
              }}>
                <Icon size={16} style={{ background: grad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: `drop-shadow(0 0 6px ${glow})` }} />
              </div>
            </div>
            {isLoading
              ? <div className="skeleton" style={{ height: 32, width: '65%', marginBottom: 6 }} />
              : <div className="stat-value" style={{
                  backgroundImage: grad,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  fontSize: key === 'top' && topCategory ? '1.1rem' : '1.625rem',
                  fontFamily: key === 'top' ? 'Inter, sans-serif' : 'JetBrains Mono, monospace',
                  marginBottom: 4,
                }}>
                  {statValues[key]}
                </div>
            }
            <div className="stat-meta">{isLoading ? '' : statSubs[key]}</div>
          </div>
        ))}
      </div>

      {/* Weekly Budget */}
      {weekBudget > 0 && (
        <div className="card slide-up" style={{ marginBottom: 20, padding: '18px 24px' }}>
          <div className="flex-between" style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="card-label" style={{ margin: 0 }}>Weekly Budget</div>
              <span className="badge" style={{
                background: weekPct >= 100 ? 'var(--rose-dim)'   : weekPct >= 80 ? 'var(--amber-dim)' : 'var(--emerald-dim)',
                color:      weekPct >= 100 ? 'var(--rose)'       : weekPct >= 80 ? 'var(--amber)'     : 'var(--emerald)',
                fontSize: '0.7rem',
              }}>
                {weekPct}%
              </span>
            </div>
            <span className="font-mono text-sm" style={{ color: weekPct >= 100 ? 'var(--rose)' : 'var(--emerald)' }}>
              {formatCurrency(weekSpent)} <span className="text-muted">/ {formatCurrency(weekBudget)}</span>
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{
              width: `${weekPct}%`,
              background: weekPct >= 100
                ? 'linear-gradient(90deg, #F43F5E, #EC4899)'
                : weekPct >= 80
                ? 'linear-gradient(90deg, #F59E0B, #F43F5E)'
                : 'linear-gradient(90deg, #7C3AED, #3B82F6)',
            }} />
          </div>
          <div className="flex-between" style={{ marginTop: 7 }}>
            <span className="text-xs text-muted">{weekRange.startDate} → {weekRange.endDate}</span>
            <span className="text-xs text-muted">{formatCurrency(Math.max(0, weekBudget - weekSpent))} left</span>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-2" style={{ marginBottom: 20 }}>
        <div className="card slide-up">
          <div className="card-label" style={{ marginBottom: 16 }}>Spending by Category — {month}</div>
          <SpendingByCategory data={monthSummary.byCategory} />
        </div>
        <div className="card slide-up">
          <div className="card-label" style={{ marginBottom: 16 }}>Daily Breakdown — {month}</div>
          <DailyBreakdown data={monthSummary.byDay} />
        </div>
      </div>

      {/* Trend */}
      <div className="card slide-up" style={{ marginBottom: 20 }}>
        <div className="card-label" style={{ marginBottom: 16 }}>Monthly Trend — {year}</div>
        <MonthlyTrend data={yearSummary.byMonth} />
      </div>

      {/* Recent */}
      <div className="card slide-up">
        <div className="flex-between" style={{ marginBottom: 16 }}>
          <div className="card-label" style={{ margin: 0 }}>Recent Expenses</div>
          <a href="/expenses" className="btn btn-ghost btn-sm" style={{ fontSize: '0.8rem', color: 'var(--violet-light)' }}>
            View All →
          </a>
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 48 }} />)}
          </div>
        ) : recent.length === 0 ? (
          <div className="empty-state" style={{ padding: '28px 0' }}>
            <div className="empty-state-icon">🧾</div>
            <h3>No expenses this month</h3>
            <p>Click "+ Add Expense" to start tracking.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th><th>Category</th><th>Description</th>
                  <th>Method</th><th>Amount</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>{recent.map(e => <ExpenseRow key={e.id} expense={e} />)}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
