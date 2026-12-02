import { useEffect, useMemo, useState } from 'react';
import BudgetsView from './components/BudgetsView';
import CashflowChart from './components/CashflowChart';
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconLayout,
  IconList,
  IconMenu,
  IconMoon,
  IconPlus,
  IconPulse,
  IconSun,
  IconTarget,
  IconWallet,
} from './components/Icons';
import TransactionModal from './components/TransactionModal';
import TransactionsTable from './components/TransactionsTable';
import {
  CATEGORIES,
  HISTORICAL_CASHFLOW,
  INITIAL_BUDGETS,
  INITIAL_TRANSACTIONS,
  formatCurrency,
} from './data/mockData';

const STORAGE_KEYS = {
  transactions: 'pulseledger_transactions_v1',
  budgets: 'pulseledger_budgets_v1',
  theme: 'pulseledger_theme_v1',
};

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => loadStored(STORAGE_KEYS.theme, 'light'));
  const [transactions, setTransactions] = useState(() =>
    loadStored(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS)
  );
  const [budgets, setBudgets] = useState(() =>
    loadStored(STORAGE_KEYS.budgets, INITIAL_BUDGETS)
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
    } catch {
      // Ignore storage quota errors
    }
  }, [budgets]);

  const metrics = useMemo(() => {
    let income = 0;
    let expenses = 0;
    const spentByCategory = {};

    for (const tx of transactions) {
      if (tx.type === 'income') {
        income += tx.amount;
      } else {
        expenses += tx.amount;
        spentByCategory[tx.category] = (spentByCategory[tx.category] || 0) + tx.amount;
      }
    }

    const net = income - expenses;
    const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;

    return { income, expenses, net, savingsRate, spentByCategory };
  }, [transactions]);

  const cashflowSeries = useMemo(() => {
    return [
      ...HISTORICAL_CASHFLOW,
      {
        month: 'Dec',
        income: Math.round(metrics.income),
        expenses: Math.round(metrics.expenses),
      },
    ];
  }, [metrics.income, metrics.expenses]);

  const topExpenseCategories = useMemo(() => {
    return CATEGORIES.filter((c) => metrics.spentByCategory[c.id] > 0)
      .map((c) => ({
        ...c,
        amount: metrics.spentByCategory[c.id],
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [metrics.spentByCategory]);

  const handleSaveTransaction = (txData) => {
    setTransactions((prev) => {
      const exists = prev.some((t) => t.id === txData.id);
      if (exists) {
        return prev.map((t) => (t.id === txData.id ? txData : t));
      }
      return [txData, ...prev];
    });
  };

  const handleDeleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleOpenAdd = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (tx) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  const handleUpdateBudget = (catId, newLimit) => {
    setBudgets((prev) => ({ ...prev, [catId]: newLimit }));
  };

  const handleResetDemo = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGETS);
  };

  const pageMeta = {
    overview: {
      title: 'Financial Overview',
      subtitle: 'Real-time cashflow, spending breakdown, and recent activity',
    },
    transactions: {
      title: 'Transactions Ledger',
      subtitle: 'Search, filter, edit, and export your financial records',
    },
    budgets: {
      title: 'Monthly Budgets',
      subtitle: 'Track category limits against live transaction totals',
    },
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <IconLayout /> },
    { id: 'transactions', label: 'Transactions', icon: <IconList /> },
    { id: 'budgets', label: 'Budgets', icon: <IconTarget /> },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <IconPulse />
          </div>
          <div>
            <span className="brand-name">PulseLedger</span>
            <span className="brand-tag">Cashflow Studio</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%' }}
            onClick={handleResetDemo}
          >
            Reset Demo Data
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-ghost mobile-menu-btn"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle navigation"
            >
              <IconMenu />
            </button>
            <div>
              <h1 className="page-title">{pageMeta[activeTab].title}</h1>
              <p className="page-subtitle">{pageMeta[activeTab].subtitle}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label="Toggle theme"
              title="Toggle light/dark mode"
            >
              {theme === 'light' ? <IconMoon /> : <IconSun />}
            </button>
            <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
              <IconPlus />
              Add Transaction
            </button>
          </div>
        </header>

        <main className="content-container">
          {activeTab === 'overview' && (
            <>
              <section className="kpi-grid" aria-label="Key metrics">
                <div className="card kpi-card">
                  <div className="kpi-header">
                    <span>Net Cashflow</span>
                    <span className="kpi-icon">
                      <IconWallet />
                    </span>
                  </div>
                  <div className="kpi-value">{formatCurrency(metrics.net)}</div>
                  <div className="kpi-footer">
                    <span className={`pill ${metrics.net >= 0 ? 'pill-success' : 'pill-danger'}`}>
                      {metrics.net >= 0 ? 'Surplus' : 'Deficit'}
                    </span>
                    <span>Current ledger period</span>
                  </div>
                </div>

                <div className="card kpi-card">
                  <div className="kpi-header">
                    <span>Total Income</span>
                    <span className="kpi-icon" style={{ color: 'var(--success)' }}>
                      <IconArrowUpRight />
                    </span>
                  </div>
                  <div className="kpi-value">{formatCurrency(metrics.income)}</div>
                  <div className="kpi-footer">
                    <span className="pill pill-success">+8.4%</span>
                    <span>vs. prior month</span>
                  </div>
                </div>

                <div className="card kpi-card">
                  <div className="kpi-header">
                    <span>Total Expenses</span>
                    <span className="kpi-icon" style={{ color: 'var(--danger)' }}>
                      <IconArrowDownRight />
                    </span>
                  </div>
                  <div className="kpi-value">{formatCurrency(metrics.expenses)}</div>
                  <div className="kpi-footer">
                    <span className="pill pill-neutral">{topExpenseCategories.length} categories</span>
                    <span>active spend</span>
                  </div>
                </div>

                <div className="card kpi-card">
                  <div className="kpi-header">
                    <span>Savings Rate</span>
                    <span className="kpi-icon" style={{ color: 'var(--accent)' }}>
                      <IconTarget />
                    </span>
                  </div>
                  <div className="kpi-value">{metrics.savingsRate}%</div>
                  <div className="kpi-footer">
                    <span className={`pill ${metrics.savingsRate >= 20 ? 'pill-success' : 'pill-warning'}`}>
                      {metrics.savingsRate >= 20 ? 'On Target' : 'Below 20%'}
                    </span>
                    <span>Target: 20%+</span>
                  </div>
                </div>
              </section>

              <section className="dashboard-grid">
                <CashflowChart data={cashflowSeries} />

                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">Expense Breakdown</h2>
                      <p className="card-subtitle">Share of total spending</p>
                    </div>
                  </div>
                  <div className="category-list">
                    {topExpenseCategories.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        No expenses recorded yet.
                      </p>
                    ) : (
                      topExpenseCategories.map((cat) => {
                        const pct =
                          metrics.expenses > 0
                            ? Math.round((cat.amount / metrics.expenses) * 100)
                            : 0;
                        return (
                          <div className="category-row" key={cat.id}>
                            <div className="category-meta">
                              <span className="category-name">
                                <span
                                  className="color-swatch"
                                  style={{ background: cat.color }}
                                />
                                {cat.label}
                              </span>
                              <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                                {formatCurrency(cat.amount)} ({pct}%)
                              </span>
                            </div>
                            <div className="progress-track">
                              <div
                                className="progress-fill"
                                style={{ width: `${pct}%`, background: cat.color }}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </section>

              <TransactionsTable
                transactions={transactions}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteTransaction}
                compact
              />
            </>
          )}

          {activeTab === 'transactions' && (
            <TransactionsTable
              transactions={transactions}
              onEdit={handleOpenEdit}
              onDelete={handleDeleteTransaction}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsView
              budgets={budgets}
              spentByCategory={metrics.spentByCategory}
              onUpdateBudget={handleUpdateBudget}
            />
          )}
        </main>
      </div>

      {modalOpen && (
        <TransactionModal
          key={editingTx?.id || 'new'}
          initialTx={editingTx}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveTransaction}
        />
      )}
    </div>
  );
}
