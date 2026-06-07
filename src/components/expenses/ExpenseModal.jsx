import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import Modal from '../ui/Modal';
import { useExpenseStore } from '../../store/expenseStore';
import { PAYMENT_METHODS } from '../../utils/categories';

const schema = z.object({
  date:          z.string().min(1, 'Date is required'),
  amount:        z.string().min(1, 'Amount is required').refine(v => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Enter a valid amount'),
  category:      z.string().min(1, 'Category is required'),
  description:   z.string().optional(),
  paymentMethod: z.string().min(1, 'Payment method is required'),
});

export default function ExpenseModal({ onClose, existing }) {
  const categories = useExpenseStore(s => s.categories);
  const addExpense = useExpenseStore(s => s.addExpense);
  const updateExpense = useExpenseStore(s => s.updateExpense);

  const isEdit = Boolean(existing);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: existing
      ? { ...existing, amount: String(existing.amount) }
      : {
          date: format(new Date(), 'yyyy-MM-dd'),
          paymentMethod: 'Cash',
          category: 'Food',
        },
  });

  const onSubmit = async (data) => {
    const ok = isEdit
      ? await updateExpense({ ...data, id: existing.id })
      : await addExpense(data);
    if (ok) onClose();
  };

  return (
    <Modal
      title={isEdit ? 'Edit Expense' : 'Add New Expense'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} type="button">
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            id={isEdit ? 'edit-expense-submit' : 'add-expense-submit'}
          >
            {isSubmitting ? 'Saving…' : isEdit ? 'Update Expense' : 'Add Expense'}
          </button>
        </>
      }
    >
      {/* Date */}
      <div className="form-group">
        <label htmlFor="expense-date">Date</label>
        <input id="expense-date" type="date" className="input" {...register('date')} />
        {errors.date && <span className="error-msg">{errors.date.message}</span>}
      </div>

      {/* Amount */}
      <div className="form-group">
        <label htmlFor="expense-amount">Amount (PKR)</label>
        <div className="input-prefix">
          <span className="prefix-label">Rs</span>
          <input
            id="expense-amount"
            type="number"
            step="1"
            min="0"
            placeholder="0"
            className="input"
            {...register('amount')}
          />
        </div>
        {errors.amount && <span className="error-msg">{errors.amount.message}</span>}
      </div>

      {/* Category */}
      <div className="form-group">
        <label htmlFor="expense-category">Category</label>
        <select id="expense-category" className="input" {...register('category')}>
          {categories.map(c => (
            <option key={c.name} value={c.name}>{c.icon} {c.name}</option>
          ))}
        </select>
        {errors.category && <span className="error-msg">{errors.category.message}</span>}
      </div>

      {/* Payment Method */}
      <div className="form-group">
        <label htmlFor="expense-payment">Payment Method</label>
        <select id="expense-payment" className="input" {...register('paymentMethod')}>
          {PAYMENT_METHODS.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {/* Description */}
      <div className="form-group">
        <label htmlFor="expense-desc">Description <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
        <input
          id="expense-desc"
          type="text"
          className="input"
          placeholder="e.g. Lunch at office"
          {...register('description')}
        />
      </div>
    </Modal>
  );
}
