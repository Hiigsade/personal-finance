import { useState } from 'react';
import { CATEGORIES, formatCurrency } from '../data/mockData';

export default function BudgetsView({ budgets, spentByCategory, onUpdateBudget }) {
  const [editingCat, setEditingCat] = useState(null);
  const [draftLimit, setDraftLimit] = useState('');

  const budgetCategories = CATEGORIES.filter((c) => Object.hasOwn(budgets, c.id));

  const startEdit = (catId) => {
    setEditingCat(catId);
    setDraftLimit(String(budgets[catId]));
  };

  const saveEdit = (catId) => {
    const val = parseFloat(draftLimit);
    if (!Number.isNaN(val) && val > 0) {
      onUpdateBudget(catId, Math.round(val));
    }
    setEditingCat(null);
  };

  return (
    <div className="budgets-grid">
      {budgetCategories.map((cat) => {
        const limit = budgets[cat.id] || 0;
        const spent = spentByCategory[cat.id] || 0;
        const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
        const over = spent > limit;

        return (
          <div className="card" key={cat.id}>
            <div className="card-header" style={{ marginBottom: '12px' }}>
              <span className="category-name" style={{ fontSize: '0.95rem', fontWeight: 600 }}>
                <span className="color-swatch" style={{ background: cat.color }} />
                {cat.label}
              </span>
              <span className={`pill ${over ? 'pill-danger' : pct > 80 ? 'pill-warning' : 'pill-neutral'}`}>
                {pct}%
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '10px' }}>
              <span style={{ fontSize: '1.35rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {formatCurrency(spent)}
              </span>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                of {formatCurrency(limit)}
              </span>
            </div>

            <div className="progress-track" style={{ marginBottom: '14px' }}>
              <div
                className="progress-fill"
                style={{
                  width: `${pct}%`,
                  background: over ? 'var(--danger)' : cat.color,
                }}
              />
            </div>

            {editingCat === cat.id ? (
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="number"
                  className="input"
                  min="1"
                  value={draftLimit}
                  onChange={(e) => setDraftLimit(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit(cat.id);
                    if (e.key === 'Escape') setEditingCat(null);
                  }}
                  autoFocus
                />
                <button type="button" className="btn btn-primary" onClick={() => saveEdit(cat.id)}>
                  Save
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: over ? 'var(--danger)' : 'var(--text-muted)' }}>
                  {over
                    ? `Over by ${formatCurrency(spent - limit)}`
                    : `${formatCurrency(limit - spent)} remaining`}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                  onClick={() => startEdit(cat.id)}
                >
                  Edit Limit
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
