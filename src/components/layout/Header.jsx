import { useLocation } from 'react-router-dom';
import { Plus, RefreshCw, Menu } from 'lucide-react';
import { useExpenseStore } from '../../store/expenseStore';
import { useState } from 'react';

const pageMeta = {
  '/':           { title: 'Dashboard',    subtitle: 'Your financial overview' },
  '/expenses':   { title: 'Expenses',     subtitle: 'Track and manage your spending' },
  '/reports':    { title: 'Reports',      subtitle: 'Analytics & spending insights' },
  '/categories': { title: 'Categories',   subtitle: 'Manage expense categories' },
  '/settings':   { title: 'Settings',     subtitle: 'Configure your preferences' },
};

export default function Header({ onAddExpense, onToggleSidebar }) {
  const location = useLocation();
  const info = pageMeta[location.pathname] || pageMeta['/'];
  const forceRefresh = useExpenseStore(s => s.forceRefresh);
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    await forceRefresh();
    setSyncing(false);
  };

  return (
    <header className="top-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          className="btn btn-ghost btn-icon mobile-menu-btn"
          onClick={onToggleSidebar}
          title="Open Menu"
        >
          <Menu size={16} />
        </button>
        <div className="header-page-info">
          <h2>{info.title}</h2>
          <p className="header-page-subtitle">{info.subtitle}</p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          className="btn btn-secondary btn-sm"
          onClick={handleSync}
          disabled={syncing}
          title="Sync from Google Sheets"
          style={{ gap: 6 }}
        >
          <RefreshCw
            size={13}
            style={{ animation: syncing ? 'spin 0.8s linear infinite' : 'none' }}
          />
          <span className="btn-text">Sync</span>
        </button>

        <button
          id="add-expense-btn"
          className="btn btn-primary btn-sm"
          onClick={onAddExpense}
          style={{ gap: 6 }}
        >
          <Plus size={15} strokeWidth={2.5} />
          <span className="btn-text">Add Expense</span>
        </button>
      </div>
    </header>
  );
}
