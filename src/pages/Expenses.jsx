import { useState } from 'react';
import { Download } from 'lucide-react';
import { useExpenseStore } from '../store/expenseStore';
import ExpenseList from '../components/expenses/ExpenseList';
import { getCurrentMonth, formatCurrency } from '../utils/formatters';
import { format } from 'date-fns';

function generateLastMonths(n) {
  const months = [];
  const now = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ value: format(d, 'yyyy-MM'), label: format(d, 'MMM yyyy') });
  }
  return months;
}

export default function Expenses() {
  const { allExpenses } = useExpenseStore();
  const [activeMonth, setActiveMonth] = useState(getCurrentMonth());

  const handleExportCSV = () => {
    const toExport = activeMonth
      ? allExpenses.filter(e => String(e.date).startsWith(activeMonth))
      : allExpenses;
    if (!toExport.length) return;

    const headers = ['Date', 'Day', 'Amount', 'Category', 'Description', 'Payment Method'];
    const rows = toExport.map(e => [
      e.date, e.day, e.amount, e.category, e.description || '', e.paymentMethod,
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `expenses-${activeMonth || 'all'}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };



  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">All Expenses</h1>
          <p className="page-subtitle">Full history of your spending</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={handleExportCSV} id="export-csv-btn">
          <Download size={15} />
          Export CSV
        </button>
      </div>

      {/* Quick Month Filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {generateLastMonths(6).map(m => (
          <button
            key={m.value}
            className={`btn btn-sm ${activeMonth === m.value ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveMonth(m.value)}
          >
            {m.label}
          </button>
        ))}
        <button
          className={`btn btn-sm ${!activeMonth ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveMonth('')}
        >
          All Time
        </button>
      </div>

      {/* ExpenseList filters client-side using filterMonth prop */}
      <ExpenseList filterMonth={activeMonth || undefined} />
    </div>
  );
}
