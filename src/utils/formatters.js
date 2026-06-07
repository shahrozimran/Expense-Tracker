import { format, parseISO } from 'date-fns';
import { startOfWeek, endOfWeek, getWeek, getYear } from 'date-fns';

// Normalize any date format Apps Script might return to 'yyyy-MM-dd'
const MONTHS_MAP = { Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',
                     Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12' };

function toISODate(val) {
  if (!val) return '';
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.substring(0, 10);
  const parts = s.split(/\s+/);
  if (parts.length >= 3) {
    const mon  = MONTHS_MAP[parts[1]];
    const day  = parts[2]?.padStart(2, '0');
    const year = parts[3] && /^\d{4}$/.test(parts[3])
      ? parts[3]
      : String(new Date().getFullYear());
    if (mon && day) return `${year}-${mon}-${day}`;
  }
  try {
    const d = new Date(s);
    if (!isNaN(d)) {
      return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    }
  } catch(_) {}
  return s.substring(0, 10);
}

// Format PKR currency
export const formatCurrency = (amount, currency = 'PKR') => {
  if (currency === 'PKR') {
    return `Rs ${Number(amount || 0).toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount || 0);
};

// Format date string to readable
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    return format(parseISO(toISODate(dateStr)), 'MMM dd, yyyy');
  } catch { return String(dateStr); }
};

export const formatDateShort = (dateStr) => {
  if (!dateStr) return '';
  try {
    return format(parseISO(toISODate(dateStr)), 'MMM dd');
  } catch { return String(dateStr); }
};

export const formatMonth = (monthStr) => {
  if (!monthStr) return '';
  try {
    return format(parseISO(`${monthStr}-01`), 'MMMM yyyy');
  } catch { return monthStr; }
};

// Get week key e.g. "2026-W23"
export const getWeekKey = (date = new Date()) => {
  const w = String(getWeek(date)).padStart(2, '0');
  return `${getYear(date)}-W${w}`;
};

// Get week date range
export const getWeekRange = (date = new Date()) => {
  return {
    startDate: format(startOfWeek(date, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
    endDate:   format(endOfWeek(date, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
  };
};

// Get current month key e.g. "2026-06"
export const getCurrentMonth = () => format(new Date(), 'yyyy-MM');

// Get current year
export const getCurrentYear = () => String(new Date().getFullYear());

// Budget usage percentage
export const getBudgetPercent = (spent, budget) => {
  if (!budget || budget <= 0) return 0;
  return Math.min(100, Math.round((spent / budget) * 100));
};
