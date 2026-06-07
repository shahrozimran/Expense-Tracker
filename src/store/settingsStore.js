// API URL is now in .env (VITE_APPS_SCRIPT_URL), not in the settings store.
// This store only holds user preferences that are safe to keep in localStorage.

import { create } from 'zustand';

export const useSettingsStore = create((set) => ({
  currency:          localStorage.getItem('currency') || 'PKR',
  weeklyBudget:      parseFloat(localStorage.getItem('weekly_budget') || '0'),
  weeklyBudgetAlert: parseFloat(localStorage.getItem('weekly_budget_alert') || '80'),

  setCurrency: (currency) => {
    localStorage.setItem('currency', currency);
    set({ currency });
  },
  setWeeklyBudget: (amount) => {
    localStorage.setItem('weekly_budget', String(amount));
    set({ weeklyBudget: amount });
  },
  setWeeklyBudgetAlert: (pct) => {
    localStorage.setItem('weekly_budget_alert', String(pct));
    set({ weeklyBudgetAlert: pct });
  },
}));
