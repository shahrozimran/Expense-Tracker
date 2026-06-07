import { create } from 'zustand';
import * as api from '../api/sheetsApi';
import { DEFAULT_CATEGORIES } from '../utils/categories';

// ─── DATE NORMALIZATION ───────────────────────────────────────────────────────
// The old Apps Script returns dates as JS Date.toString() like "Sat Jun 06 2026 ..."
// The new fixed Apps Script returns "yyyy-MM-dd".
// Either way, we normalize to "yyyy-MM-dd" here so all filtering works.

const MONTHS = { Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',
                 Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12' };

function dateToISO(val) {
  if (!val) return '';
  const s = String(val).trim();

  // Already ISO "yyyy-MM-dd" or "yyyy-MM-ddT..."
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.substring(0, 10);

  // JS Date.toString() → "Sat Jun 06 2026 00:00:00 GMT..."
  // or Apps Script serialized → "Sat Jun 06 2026"
  const parts = s.split(/\s+/);
  // parts: ["Sat","Jun","06","2026", ...]  or ["Sat","Jun","06"]
  if (parts.length >= 3) {
    const mon  = MONTHS[parts[1]];
    const day  = parts[2]?.padStart(2, '0');
    // Year might be in position 3 — if missing, use current year
    const year = parts[3] && /^\d{4}$/.test(parts[3])
      ? parts[3]
      : String(new Date().getFullYear());
    if (mon && day) return `${year}-${mon}-${day}`;
  }

  // Fallback: try native Date parse
  try {
    const d = new Date(s);
    if (!isNaN(d)) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${dd}`;
    }
  } catch (_) {}

  return s.substring(0, 10); // last resort
}

// ─── CLIENT-SIDE FILTER HELPERS ───────────────────────────────────────────────

export const filterExpenses = (expenses, filters = {}) => {
  const { month, year, startDate, endDate, category } = filters;
  return expenses.filter(e => {
    const d = dateToISO(e.date);               // normalize any date format
    if (month     && !d.startsWith(month))     return false;
    if (year      && !d.startsWith(year))      return false;
    if (startDate && d < startDate)            return false;
    if (endDate   && d > endDate)              return false;
    if (category  && e.category !== category)  return false;
    return true;
  });
};

export const computeSummary = (expenses) => {
  const byCategory = {};
  const byDay      = {};
  const byMonth    = {};
  let total = 0;

  expenses.forEach(e => {
    const amt   = parseFloat(e.amount) || 0;
    const d     = dateToISO(e.date);           // normalize any date format
    const month = d.substring(0, 7);

    total                  += amt;
    byCategory[e.category]  = (byCategory[e.category] || 0) + amt;
    byDay[d]                = (byDay[d]               || 0) + amt;
    byMonth[month]          = (byMonth[month]          || 0) + amt;
  });

  return { total, byCategory, byDay, byMonth, count: expenses.length };
};

// ─── STORE ────────────────────────────────────────────────────────────────────

export const useExpenseStore = create((set, get) => ({
  // allExpenses holds EVERY expense fetched from Sheets (no server filter).
  // Components derive their view by calling filterExpenses() on this array.
  allExpenses: [],
  categories:  DEFAULT_CATEGORIES,
  loading:     false,
  initialized: false, // true once the first successful fetch completes
  error:       null,
  toasts:      [],

  // ---------- TOAST ----------
  addToast: (message, type = 'success') => {
    const id = Date.now();
    set(s => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => get().removeToast(id), 3500);
  },
  removeToast: (id) => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),

  // ---------- EXPENSES ----------
  // Always fetches ALL expenses — no server-side filtering.
  // This is the single source of truth; pages filter client-side.
  fetchAllExpenses: async () => {
    // Don't re-fetch if already loaded (navigation won't wipe data).
    // Pages can call forceRefresh() to reload after external changes.
    if (get().initialized) return;

    set({ loading: true, error: null });
    try {
      const data = await api.fetchAllExpenses({}); // no filters
      set({
        allExpenses: Array.isArray(data) ? data : [],
        loading:     false,
        initialized: true,
      });
    } catch (err) {
      set({ loading: false, error: err.message });
      if (!err.message.includes('not configured')) {
        get().addToast(`Could not load expenses: ${err.message}`, 'error');
      }
    }
  },

  // Force a fresh reload from Sheets (e.g. after external edit)
  forceRefresh: async () => {
    set({ initialized: false });
    await get().fetchAllExpenses();
  },

  addExpense: async (formData) => {
    const tempId = `temp-${Date.now()}`;
    const previousExpenses = get().allExpenses;
    
    // Create new optimistic expense
    const newExpense = {
      ...formData,
      id:        tempId,
      day:       ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(formData.date).getDay()] || '',
      createdAt: new Date().toISOString(),
      amount:    parseFloat(formData.amount),
    };
    
    // Prepend immediately
    set(s => ({ allExpenses: [newExpense, ...s.allExpenses] }));
    get().addToast('Expense added!', 'success');

    try {
      const result = await api.addExpense(formData);
      // Replace the temp ID and update with actual sheets data
      set(s => ({
        allExpenses: s.allExpenses.map(e =>
          e.id === tempId
            ? {
                ...formData,
                id:        result.id,
                day:       result.day,
                createdAt: result.createdAt,
                amount:    parseFloat(formData.amount),
              }
            : e
        ),
      }));
      return true;
    } catch (err) {
      // Revert on error
      set({ allExpenses: previousExpenses });
      get().addToast(`Failed to add expense: ${err.message}`, 'error');
      return false;
    }
  },

  updateExpense: async (formData) => {
    const previousExpenses = get().allExpenses;
    
    // Optimistically update item
    set(s => ({
      allExpenses: s.allExpenses.map(e =>
        e.id === formData.id
          ? { ...formData, day: e.day, amount: parseFloat(formData.amount) }
          : e
      ),
    }));
    get().addToast('Expense updated!', 'success');

    try {
      const result = await api.updateExpense(formData);
      // Update with latest server metadata (day/createdAt)
      set(s => ({
        allExpenses: s.allExpenses.map(e =>
          e.id === formData.id
            ? { ...formData, day: result.day, amount: parseFloat(formData.amount) }
            : e
        ),
      }));
      return true;
    } catch (err) {
      // Revert on error
      set({ allExpenses: previousExpenses });
      get().addToast(`Failed to update: ${err.message}`, 'error');
      return false;
    }
  },

  deleteExpense: async (id) => {
    const previousExpenses = get().allExpenses;
    
    // Optimistically remove item
    set(s => ({ allExpenses: s.allExpenses.filter(e => e.id !== id) }));
    get().addToast('Expense deleted.', 'success');

    try {
      await api.deleteExpense(id);
    } catch (err) {
      // Revert on error
      set({ allExpenses: previousExpenses });
      get().addToast(`Failed to delete: ${err.message}`, 'error');
    }
  },

  // ---------- CATEGORIES ----------
  fetchCategories: async () => {
    try {
      const data = await api.fetchCategories();
      if (data && data.length > 0) set({ categories: data });
    } catch (_) {
      // Fall back to defaults silently
    }
  },

  addCategory: async (cat) => {
    const previousCategories = get().categories;
    
    // Optimistically add category
    set(s => ({ categories: [...s.categories, cat] }));
    get().addToast('Category added!', 'success');

    try {
      await api.addCategory(cat);
      return true;
    } catch (err) {
      // Revert on error
      set({ categories: previousCategories });
      get().addToast(`Failed to add category: ${err.message}`, 'error');
      return false;
    }
  },

  deleteCategory: async (name) => {
    const previousCategories = get().categories;
    
    // Optimistically remove category
    set(s => ({ categories: s.categories.filter(c => c.name !== name) }));
    get().addToast('Category deleted.', 'success');

    try {
      await api.deleteCategory(name);
    } catch (err) {
      // Revert on error
      set({ categories: previousCategories });
      get().addToast(`Failed to delete category: ${err.message}`, 'error');
    }
  },
}));
