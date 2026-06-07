import { CheckCircle2, XCircle, Info, AlertCircle, X } from 'lucide-react';
import { useExpenseStore } from '../../store/expenseStore';

const ICONS = {
  success: { Icon: CheckCircle2, color: 'var(--emerald)' },
  error:   { Icon: XCircle,      color: 'var(--rose)'    },
  info:    { Icon: Info,         color: 'var(--blue)'    },
  warning: { Icon: AlertCircle,  color: 'var(--amber)'   },
};

export default function ToastContainer() {
  const toasts      = useExpenseStore(s => s.toasts);
  const removeToast = useExpenseStore(s => s.removeToast);

  if (!toasts.length) return null;

  return (
    <div className="toast-container">
      {toasts.map(t => {
        const { Icon, color } = ICONS[t.type] || ICONS.info;
        return (
          <div key={t.id} className={`toast ${t.type}`}>
            <Icon size={17} style={{ color, flexShrink: 0 }} />
            <span style={{ flex: 1, color: 'var(--text-primary)' }}>{t.message}</span>
            <button
              className="btn btn-ghost btn-icon"
              onClick={() => removeToast(t.id)}
              style={{ padding: 3, color: 'var(--text-muted)' }}
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
