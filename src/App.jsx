import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import Layout     from './components/layout/Layout';
import Dashboard  from './pages/Dashboard';
import Expenses   from './pages/Expenses';
import Reports    from './pages/Reports';
import Categories from './pages/Categories';
import Settings   from './pages/Settings';
import Login      from './pages/Login';
import { useExpenseStore } from './store/expenseStore';
import { useAuthStore } from './store/authStore';

export default function App() {
  const { isAuthenticated } = useAuthStore();
  const fetchAllExpenses = useExpenseStore(s => s.fetchAllExpenses);
  const fetchCategories  = useExpenseStore(s => s.fetchCategories);

  // Fetch all data once on startup (only if authenticated)
  useEffect(() => {
    if (isAuthenticated) {
      fetchCategories();
      fetchAllExpenses();
    }
  }, [isAuthenticated, fetchCategories, fetchAllExpenses]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Login Page Route */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
        />

        {/* Protected Application Layout */}
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <Layout>
                <Routes>
                  <Route path="/"           element={<Dashboard />} />
                  <Route path="/expenses"   element={<Expenses />} />
                  <Route path="/reports"    element={<Reports />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/settings"   element={<Settings />} />
                  <Route path="*"           element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
