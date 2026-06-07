import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { useExpenseStore } from '../../store/expenseStore';
import ToastContainer from '../ui/ToastContainer';
import ExpenseModal from '../expenses/ExpenseModal';

export default function Layout({ children }) {
  const [showModal, setShowModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toasts = useExpenseStore(s => s.toasts);
  const removeToast = useExpenseStore(s => s.removeToast);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="main-content">
        <Header
          onAddExpense={() => setShowModal(true)}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />
        <main className="page-body">
          {children}
        </main>
      </div>

      {showModal && (
        <ExpenseModal onClose={() => setShowModal(false)} />
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
