import { useMemo, useState } from 'react';
import {
  CATEGORIES,
  CATEGORY_COLOR_MAP,
  formatCurrency,
  formatDate,
} from '../data/mockData';
import { IconDownload, IconEdit, IconSearch, IconTrash } from './Icons';

export default function TransactionsTable({
  transactions,
  onEdit,
  onDelete,
  compact = false,
}) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
        if (
          q &&
          !tx.merchant.toLowerCase().includes(q) &&
          !tx.category.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, query, typeFilter, categoryFilter]);

  const rows = compact ? filtered.slice(0, 6) : filtered;

  const exportCsv = () => {
    const header = ['Date', 'Merchant', 'Category', 'Type', 'Amount', 'Status'];
    const lines = filtered.map((tx) =>
      [
        tx.date,
        `"${tx.merchant.replace(/"/g, '""')}"`,
        tx.category,
        tx.type,
        tx.amount.toFixed(2),
        tx.status,
      ].join(',')
    );
    const csv = [header.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulse-ledger-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            {compact ? 'Recent Transactions' : 'Transactions Ledger'}
          </h2>
          <p className="card-subtitle">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} matching filters
          </p>
        </div>
        {!compact && (
          <button type="button" className="btn btn-secondary" onClick={exportCsv}>
            <IconDownload />
            Export CSV
          </button>
        )}
      </div>

      {!compact && (
        <div className="toolbar">
          <div className="search-box">
            <span className="search-icon">
              <IconSearch />
            </span>
            <input
              type="text"
              className="input"
              placeholder="Search merchant or category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <select
              className="select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by type"
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>
            <select
              className="select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="table-scroll">
        <table className="tx-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Merchant</th>
              <th>Category</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Amount</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                  No transactions match your current filters.
                </td>
              </tr>
            ) : (
              rows.map((tx) => (
                <tr key={tx.id}>
                  <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {formatDate(tx.date)}
                  </td>
                  <td style={{ fontWeight: 500 }}>{tx.merchant}</td>
                  <td>
                    <span className="category-name">
                      <span
                        className="color-swatch"
                        style={{ background: CATEGORY_COLOR_MAP[tx.category] || '#64748b' }}
                      />
                      {tx.category}
                    </span>
                  </td>
                  <td>
                    <span className={`pill ${tx.status === 'Cleared' ? 'pill-success' : 'pill-warning'}`}>
                      {tx.status}
                    </span>
                  </td>
                  <td
                    style={{ textAlign: 'right' }}
                    className={tx.type === 'income' ? 'amount-pos' : 'amount-neg'}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => onEdit(tx)}
                      aria-label={`Edit ${tx.merchant}`}
                    >
                      <IconEdit />
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-ghost"
                      onClick={() => onDelete(tx.id)}
                      aria-label={`Delete ${tx.merchant}`}
                    >
                      <IconTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
