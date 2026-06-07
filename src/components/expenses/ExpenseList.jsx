import { useMemo, useState } from 'react';
import { Search, X, RefreshCw } from 'lucide-react';
import { useExpenseStore, filterExpenses } from '../../store/expenseStore';
import ExpenseRow from './ExpenseRow';
import { formatCurrency } from '../../utils/formatters';

const PAGE_SIZE = 15;

export default function ExpenseList({ filterMonth, filterYear }) {
  const allExpenses  = useExpenseStore(s => s.allExpenses);
  const loading      = useExpenseStore(s => s.loading);
  const initialized  = useExpenseStore(s => s.initialized);
  const forceRefresh = useExpenseStore(s => s.forceRefresh);
  const categories   = useExpenseStore(s => s.categories);

  const [search,    setSearch]    = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [payFilter, setPayFilter] = useState('');
  const [page,      setPage]      = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  // First apply page-level month/year filter from parent
  const pageFiltered = useMemo(
    () => filterExpenses(allExpenses, { month: filterMonth, year: filterYear }),
    [allExpenses, filterMonth, filterYear]
  );

  // Then apply UI search/category/payment filters
  const filtered = useMemo(() => {
    return pageFiltered.filter(e => {
      const matchSearch = !search || (
        e.description?.toLowerCase().includes(search.toLowerCase()) ||
        e.category?.toLowerCase().includes(search.toLowerCase()) ||
        String(e.amount).includes(search)
      );
      const matchCat = !catFilter || e.category === catFilter;
      const matchPay = !payFilter || e.paymentMethod === payFilter;
      return matchSearch && matchCat && matchPay;
    });
  }, [pageFiltered, search, catFilter, payFilter]);

  // Sort newest first
  const sorted = useMemo(
    () => [...filtered].sort((a, b) => String(b.date).localeCompare(String(a.date))),
    [filtered]
  );

  const totalFiltered = sorted.reduce((s, e) => s + (parseFloat(e.amount) || 0), 0);
  const paged   = sorted.slice(0, page * PAGE_SIZE);
  const hasMore = sorted.length > paged.length;

  const clearFilters = () => { setSearch(''); setCatFilter(''); setPayFilter(''); setPage(1); };

  const handleRefresh = async () => {
    setRefreshing(true);
    await forceRefresh();
    setRefreshing(false);
  };

  if (loading && !initialized) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 56, borderRadius: 8 }} />
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Filter Bar */}
      <div className="filters-bar">
        <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
          <input
            className="input"
            style={{ paddingLeft: 36 }}
            placeholder="Search expenses…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <select
          className="input"
          style={{ width: 170 }}
          value={catFilter}
          onChange={e => { setCatFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
        </select>

        <select
          className="input"
          style={{ width: 160 }}
          value={payFilter}
          onChange={e => { setPayFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Methods</option>
          {['Cash', 'Card', 'Online Transfer', 'Cheque'].map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        {(search || catFilter || payFilter) && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
            <X size={14} /> Clear
          </button>
        )}

        <button
          className="btn btn-ghost btn-sm"
          onClick={handleRefresh}
          disabled={refreshing}
          title="Refresh from Google Sheets"
        >
          <RefreshCw size={14} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
        </button>

        <div style={{ marginLeft: 'auto', fontFamily: 'JetBrains Mono', fontSize: '0.875rem', whiteSpace: 'nowrap' }}>
          <span className="text-muted">{sorted.length} results · </span>
          <span style={{ color: 'var(--accent-red)', fontWeight: 700 }}>{formatCurrency(totalFiltered)}</span>
        </div>
      </div>

      {/* Table */}
      {sorted.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🧾</div>
          <h3>{allExpenses.length === 0 ? 'No expenses yet' : 'No results'}</h3>
          <p>{allExpenses.length === 0
            ? 'Click "+ Add Expense" to log your first expense.'
            : 'Try adjusting your filters.'
          }</p>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map(e => <ExpenseRow key={e.id} expense={e} />)}
              </tbody>
            </table>
          </div>

          {hasMore && (
            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setPage(p => p + 1)}>
                Load More ({sorted.length - paged.length} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
