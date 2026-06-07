// -----------------------------------------------------------------------
// API URL is loaded from the VITE_APPS_SCRIPT_URL environment variable.
// Set it in your .env file (never commit .env to git).
// On Vercel: add it in Project → Settings → Environment Variables.
// -----------------------------------------------------------------------

const API_URL = import.meta.env.VITE_APPS_SCRIPT_URL;

const getApiUrl = () => {
  if (!API_URL) throw new Error('VITE_APPS_SCRIPT_URL is not set in your .env file.');
  return API_URL;
};

// Shared GET helper
const appsGet = async (params) => {
  const url = getApiUrl();
  if (!url) throw new Error('API URL not configured. Go to Settings.');
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${url}?${qs}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Unknown error');
  return json.data;
};

// Shared POST helper — uses text/plain to avoid CORS preflight
const appsPost = async (body) => {
  const url = getApiUrl();
  if (!url) throw new Error('API URL not configured. Go to Settings.');
  const res = await fetch(url, {
    method: 'POST',
    // text/plain is a "simple" content-type → no preflight OPTIONS request
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify(body),
    redirect: 'follow',
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Unknown error');
  return json.data;
};

// ---------- EXPENSES ----------

export const fetchAllExpenses = (filters = {}) =>
  appsGet({ action: 'GET_ALL', ...filters });

export const addExpense = (data) =>
  appsPost({ action: 'ADD', data });

export const updateExpense = (data) =>
  appsPost({ action: 'UPDATE', data });

export const deleteExpense = (id) =>
  appsPost({ action: 'DELETE', id });

// ---------- SUMMARY ----------

export const fetchSummary = (filters = {}) =>
  appsGet({ action: 'GET_SUMMARY', ...filters });

// ---------- WEEKLY BUDGET ----------

export const fetchWeeklyBudget = (week) =>
  appsGet({ action: 'GET_WEEKLY_BUDGET', week });

export const setWeeklyBudget = (data) =>
  appsPost({ action: 'SET_WEEKLY_BUDGET', data });

export const fetchWeeklySpent = ({ startDate, endDate }) =>
  appsGet({ action: 'GET_WEEKLY_SPENT', startDate, endDate });

// ---------- CATEGORIES ----------

export const fetchCategories = () =>
  appsGet({ action: 'GET_CATEGORIES' });

export const addCategory = (data) =>
  appsPost({ action: 'ADD_CATEGORY', data });

export const deleteCategory = (name) =>
  appsPost({ action: 'DELETE_CATEGORY', name });
