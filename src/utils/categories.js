// Default categories with icons, colors
export const DEFAULT_CATEGORIES = [
  { name: 'Food',          icon: '🍔', color: '#FF6B6B' },
  { name: 'Transport',     icon: '🚗', color: '#4FC3F7' },
  { name: 'Shopping',      icon: '🛍️', color: '#AB47BC' },
  { name: 'Bills',         icon: '📃', color: '#FF7043' },
  { name: 'Health',        icon: '💊', color: '#66BB6A' },
  { name: 'Entertainment', icon: '🎬', color: '#FFCA28' },
  { name: 'Education',     icon: '📚', color: '#26C6DA' },
  { name: 'Other',         icon: '💼', color: '#78909C' },
];

export const PAYMENT_METHODS = ['Cash', 'Card', 'Online Transfer', 'Cheque'];

export const getCategoryMeta = (name, categories = DEFAULT_CATEGORIES) => {
  return categories.find(c => c.name === name) || { name, icon: '💼', color: '#78909C' };
};
