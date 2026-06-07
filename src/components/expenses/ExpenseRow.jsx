import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { getCategoryMeta } from '../../utils/categories';
import { useExpenseStore } from '../../store/expenseStore';
import ExpenseModal from './ExpenseModal';

export default function ExpenseRow({ expense }) {
  const [editing,    setEditing]    = useState(false);
  const [confirming, setConfirming] = useState(false);
  const deleteExpense = useExpenseStore(s => s.deleteExpense);
  const categories    = useExpenseStore(s => s.categories);
  const cat = getCategoryMeta(expense.category, categories);

  const handleDelete = () => {
    if (confirming) {
      deleteExpense(expense.id);
    } else {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 2500);
    }
  };

  return (
    <>
      <tr>
        {/* Date */}
        <td>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{formatDate(expense.date)}</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{expense.day}</span>
          </div>
        </td>

        {/* Category */}
        <td>
          <span className="badge" style={{
            background: `${cat.color}18`,
            color: cat.color,
            border: `1px solid ${cat.color}35`,
          }}>
            {cat.icon} {expense.category}
          </span>
        </td>

        {/* Description */}
        <td style={{ maxWidth: 200 }}>
          <span style={{ fontSize: '0.875rem', color: expense.description ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
            {expense.description || '—'}
          </span>
        </td>

        {/* Payment Method */}
        <td>
          <span className="badge" style={{
            background: 'rgba(255,255,255,0.04)',
            color: 'var(--text-muted)',
            border: '1px solid var(--border)',
            fontSize: '0.69rem',
          }}>
            {expense.paymentMethod}
          </span>
        </td>

        {/* Amount */}
        <td>
          <span className="font-mono font-bold" style={{ fontSize: '0.9375rem', color: 'var(--rose)' }}>
            {formatCurrency(expense.amount)}
          </span>
        </td>

        {/* Actions */}
        <td>
          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
            <button
              className="btn btn-ghost btn-icon"
              title="Edit"
              onClick={() => setEditing(true)}
              style={{ color: 'var(--text-muted)' }}
            >
              <Pencil size={14} />
            </button>
            <button
              className={`btn btn-icon ${confirming ? 'btn-danger' : 'btn-ghost'}`}
              title={confirming ? 'Click to confirm delete' : 'Delete'}
              onClick={handleDelete}
              style={!confirming ? { color: 'var(--text-muted)' } : {}}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </td>
      </tr>

      {editing && <ExpenseModal existing={expense} onClose={() => setEditing(false)} />}
    </>
  );
}
