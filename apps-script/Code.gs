// ============================================================
// EXPENSE TRACKER — Google Apps Script API
// Deploy as Web App with access: "Anyone"
// ============================================================

const SHEET_NAME_EXPENSES   = 'Expenses';
const SHEET_NAME_CATEGORIES = 'Categories';
const SHEET_NAME_BUDGETS    = 'Budgets';

// ---------- HELPERS ----------

function getSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    // Initialize headers
    if (name === SHEET_NAME_EXPENSES) {
      sheet.appendRow(['ID', 'Date', 'Day', 'Amount', 'Category', 'Description', 'Payment Method', 'Created At']);
    } else if (name === SHEET_NAME_CATEGORIES) {
      sheet.appendRow(['Name', 'Icon', 'Color']);
      // Seed default categories
      const defaults = [
        ['Food', '🍔', '#FF6B6B'],
        ['Transport', '🚗', '#4FC3F7'],
        ['Shopping', '🛍️', '#AB47BC'],
        ['Bills', '📃', '#FF7043'],
        ['Health', '💊', '#66BB6A'],
        ['Entertainment', '🎬', '#FFCA28'],
        ['Education', '📚', '#26C6DA'],
        ['Other', '💼', '#78909C'],
      ];
      defaults.forEach(row => sheet.appendRow(row));
    } else if (name === SHEET_NAME_BUDGETS) {
      sheet.appendRow(['Week', 'Budget', 'Note']);
    }
  }
  return sheet;
}

function generateId() {
  return Utilities.getUuid();
}

// Google Sheets stores date-formatted cells as JS Date objects via getValues().
// String(dateObject) → "Sat Jun 06 2026 00:00:00 GMT+0000" which breaks
// our 'yyyy-MM' prefix filters. This helper always returns 'yyyy-MM-dd'.
function dateToStr(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  // Already a string — normalise to first 10 chars (yyyy-MM-dd)
  return String(val).substring(0, 10);
}

function corsResponse(data) {
  const output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

function getDayName(dateStr) {
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const d = new Date(dateStr);
  return days[d.getDay()];
}

// ---------- doGet ----------

function doGet(e) {
  try {
    const action = e.parameter.action;

    if (action === 'GET_ALL') return getAllExpenses(e.parameter);
    if (action === 'GET_CATEGORIES') return getCategories();
    if (action === 'GET_SUMMARY') return getSummary(e.parameter);
    if (action === 'GET_WEEKLY_BUDGET') return getWeeklyBudget(e.parameter);
    if (action === 'GET_WEEKLY_SPENT') return getWeeklySpent(e.parameter);

    return corsResponse({ success: false, error: 'Unknown GET action' });
  } catch (err) {
    return corsResponse({ success: false, error: err.message });
  }
}

// ---------- doPost ----------

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;

    if (action === 'ADD')    return addExpense(body.data);
    if (action === 'UPDATE') return updateExpense(body.data);
    if (action === 'DELETE') return deleteExpense(body.id);
    if (action === 'SET_WEEKLY_BUDGET') return setWeeklyBudget(body.data);
    if (action === 'ADD_CATEGORY')    return addCategory(body.data);
    if (action === 'DELETE_CATEGORY') return deleteCategory(body.name);

    return corsResponse({ success: false, error: 'Unknown POST action' });
  } catch (err) {
    return corsResponse({ success: false, error: err.message });
  }
}

// ---------- EXPENSES CRUD ----------

function getAllExpenses(params) {
  const sheet = getSheet(SHEET_NAME_EXPENSES);
  const rows  = sheet.getDataRange().getValues();
  if (rows.length <= 1) return corsResponse({ success: true, data: [] });

  let expenses = rows.slice(1).map(row => ({
    id:            row[0],
    date:          dateToStr(row[1]),   // Always 'yyyy-MM-dd' string
    day:           row[2],
    amount:        parseFloat(row[3]) || 0,
    category:      row[4],
    description:   row[5],
    paymentMethod: row[6],
    createdAt:     row[7],
  }));

  // Filter by date range
  if (params.startDate) {
    expenses = expenses.filter(e => e.date >= params.startDate);
  }
  if (params.endDate) {
    expenses = expenses.filter(e => e.date <= params.endDate);
  }
  if (params.category) {
    expenses = expenses.filter(e => e.category === params.category);
  }
  if (params.month) {
    expenses = expenses.filter(e => e.date.startsWith(params.month));
  }
  if (params.year) {
    expenses = expenses.filter(e => e.date.startsWith(params.year));
  }

  // Sort newest first
  expenses.sort((a, b) => (b.date > a.date ? 1 : -1));

  return corsResponse({ success: true, data: expenses });
}

function addExpense(data) {
  const sheet = getSheet(SHEET_NAME_EXPENSES);
  const id    = generateId();
  const now   = new Date().toISOString();
  const day   = getDayName(data.date);

  sheet.appendRow([
    id,
    data.date,
    day,
    parseFloat(data.amount),
    data.category,
    data.description || '',
    data.paymentMethod || 'Cash',
    now,
  ]);

  return corsResponse({ success: true, data: { id, day, createdAt: now } });
}

function updateExpense(data) {
  const sheet = getSheet(SHEET_NAME_EXPENSES);
  const rows  = sheet.getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === data.id) {
      const day = getDayName(data.date);
      sheet.getRange(i + 1, 1, 1, 8).setValues([[
        data.id,
        data.date,
        day,
        parseFloat(data.amount),
        data.category,
        data.description || '',
        data.paymentMethod || 'Cash',
        rows[i][7], // keep original createdAt
      ]]);
      return corsResponse({ success: true, data: { day } });
    }
  }

  return corsResponse({ success: false, error: 'Expense not found' });
}

function deleteExpense(id) {
  const sheet = getSheet(SHEET_NAME_EXPENSES);
  const rows  = sheet.getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === id) {
      sheet.deleteRow(i + 1);
      return corsResponse({ success: true });
    }
  }

  return corsResponse({ success: false, error: 'Expense not found' });
}

// ---------- SUMMARY ----------

function getSummary(params) {
  const sheet = getSheet(SHEET_NAME_EXPENSES);
  const rows  = sheet.getDataRange().getValues();

  if (rows.length <= 1) {
    return corsResponse({ success: true, data: { total: 0, byCategory: {}, byDay: {}, byMonth: {} } });
  }

  let expenses = rows.slice(1).map(row => ({
    date:     dateToStr(row[1]),   // Always 'yyyy-MM-dd' string
    day:      row[2],
    amount:   parseFloat(row[3]) || 0,
    category: row[4],
  }));

  if (params.month)     expenses = expenses.filter(e => e.date.startsWith(params.month));
  if (params.year)      expenses = expenses.filter(e => e.date.startsWith(params.year));
  if (params.startDate) expenses = expenses.filter(e => e.date >= params.startDate);
  if (params.endDate)   expenses = expenses.filter(e => e.date <= params.endDate);

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const byCategory = {};
  const byDay = {};
  const byMonth = {};

  expenses.forEach(e => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    byDay[e.date] = (byDay[e.date] || 0) + e.amount;
    const month = e.date.substring(0, 7);
    byMonth[month] = (byMonth[month] || 0) + e.amount;
  });

  return corsResponse({ success: true, data: { total, byCategory, byDay, byMonth, count: expenses.length } });
}

// ---------- WEEKLY BUDGET ----------

function getWeeklyBudget(params) {
  const sheet = getSheet(SHEET_NAME_BUDGETS);
  const rows  = sheet.getDataRange().getValues();
  const week  = params.week; // e.g. "2026-W23"

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === week) {
      return corsResponse({ success: true, data: { week, budget: parseFloat(rows[i][1]) || 0, note: rows[i][2] } });
    }
  }

  // Return default 0 if not set
  return corsResponse({ success: true, data: { week, budget: 0 } });
}

function setWeeklyBudget(data) {
  const sheet = getSheet(SHEET_NAME_BUDGETS);
  const rows  = sheet.getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === data.week) {
      sheet.getRange(i + 1, 1, 1, 3).setValues([[data.week, parseFloat(data.budget), data.note || '']]);
      return corsResponse({ success: true });
    }
  }

  sheet.appendRow([data.week, parseFloat(data.budget), data.note || '']);
  return corsResponse({ success: true });
}

function getWeeklySpent(params) {
  const sheet = getSheet(SHEET_NAME_EXPENSES);
  const rows  = sheet.getDataRange().getValues();
  const { startDate, endDate } = params; // week's monday and sunday

  let total = 0;
  rows.slice(1).forEach(row => {
    const date = String(row[1]);
    if (date >= startDate && date <= endDate) {
      total += parseFloat(row[3]) || 0;
    }
  });

  return corsResponse({ success: true, data: { total, startDate, endDate } });
}

// ---------- CATEGORIES ----------

function getCategories() {
  const sheet = getSheet(SHEET_NAME_CATEGORIES);
  const rows  = sheet.getDataRange().getValues();

  if (rows.length <= 1) return corsResponse({ success: true, data: [] });

  const cats = rows.slice(1).map(row => ({
    name:  row[0],
    icon:  row[1],
    color: row[2],
  }));

  return corsResponse({ success: true, data: cats });
}

function addCategory(data) {
  const sheet = getSheet(SHEET_NAME_CATEGORIES);
  sheet.appendRow([data.name, data.icon || '💼', data.color || '#78909C']);
  return corsResponse({ success: true });
}

function deleteCategory(name) {
  const sheet = getSheet(SHEET_NAME_CATEGORIES);
  const rows  = sheet.getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === name) {
      sheet.deleteRow(i + 1);
      return corsResponse({ success: true });
    }
  }

  return corsResponse({ success: false, error: 'Category not found' });
}
