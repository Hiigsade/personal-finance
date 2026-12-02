export const CATEGORIES = [
  { id: 'Housing', label: 'Housing & Rent', color: '#4f46e5' },
  { id: 'Food', label: 'Food & Dining', color: '#0ea5e9' },
  { id: 'Software', label: 'Software & Cloud', color: '#8b5cf6' },
  { id: 'Transport', label: 'Transport', color: '#f59e0b' },
  { id: 'Utilities', label: 'Utilities', color: '#10b981' },
  { id: 'Entertainment', label: 'Entertainment', color: '#ec4899' },
  { id: 'Salary', label: 'Salary & Retainer', color: '#059669' },
  { id: 'Consulting', label: 'Consulting', color: '#14b8a6' },
];

export const CATEGORY_COLOR_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.color])
);

export const INITIAL_BUDGETS = {
  Housing: 2000,
  Food: 750,
  Software: 300,
  Transport: 350,
  Utilities: 280,
  Entertainment: 250,
};

export const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-101',
    date: '2026-12-01',
    merchant: 'Stripe Payout — Retainer',
    category: 'Salary',
    type: 'income',
    amount: 6400.0,
    status: 'Cleared',
  },
  {
    id: 'tx-102',
    date: '2026-12-01',
    merchant: 'Oakwood Residences',
    category: 'Housing',
    type: 'expense',
    amount: 1850.0,
    status: 'Cleared',
  },
  {
    id: 'tx-103',
    date: '2026-11-29',
    merchant: 'Figma & Linear Pro',
    category: 'Software',
    type: 'expense',
    amount: 64.0,
    status: 'Cleared',
  },
  {
    id: 'tx-104',
    date: '2026-11-28',
    merchant: 'Whole Foods Market',
    category: 'Food',
    type: 'expense',
    amount: 142.85,
    status: 'Cleared',
  },
  {
    id: 'tx-105',
    date: '2026-11-26',
    merchant: 'Northstar Advisory Fee',
    category: 'Consulting',
    type: 'income',
    amount: 1750.0,
    status: 'Cleared',
  },
  {
    id: 'tx-106',
    date: '2026-11-25',
    merchant: 'Metro Electric & Fiber',
    category: 'Utilities',
    type: 'expense',
    amount: 189.4,
    status: 'Cleared',
  },
  {
    id: 'tx-107',
    date: '2026-11-23',
    merchant: 'City Transit & Rideshare',
    category: 'Transport',
    type: 'expense',
    amount: 94.5,
    status: 'Cleared',
  },
  {
    id: 'tx-108',
    date: '2026-11-21',
    merchant: 'AWS Cloud Services',
    category: 'Software',
    type: 'expense',
    amount: 118.2,
    status: 'Pending',
  },
  {
    id: 'tx-109',
    date: '2026-11-19',
    merchant: 'Blue Bottle & Bistro',
    category: 'Food',
    type: 'expense',
    amount: 78.6,
    status: 'Cleared',
  },
  {
    id: 'tx-110',
    date: '2026-11-15',
    merchant: 'Spotify & Cinema Pass',
    category: 'Entertainment',
    type: 'expense',
    amount: 49.99,
    status: 'Cleared',
  },
];

export const HISTORICAL_CASHFLOW = [
  { month: 'Jan', income: 7100, expenses: 3920 },
  { month: 'Feb', income: 7450, expenses: 4100 },
  { month: 'Mar', income: 6900, expenses: 3780 },
  { month: 'Apr', income: 7850, expenses: 4250 },
  { month: 'May', income: 8120, expenses: 4010 },
  { month: 'Jun', income: 7600, expenses: 4380 },
  { month: 'Jul', income: 8340, expenses: 3990 },
  { month: 'Aug', income: 7920, expenses: 4180 },
  { month: 'Sep', income: 8650, expenses: 4410 },
  { month: 'Oct', income: 8200, expenses: 3960 },
  { month: 'Nov', income: 8490, expenses: 4120 },
];

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
