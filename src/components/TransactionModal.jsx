import { useEffect, useState } from 'react';
import { CATEGORIES } from '../data/mockData';
import { IconClose } from './Icons';

export default function TransactionModal({ initialTx, onClose, onSave }) {
  const [merchant, setMerchant] = useState(initialTx?.merchant || '');
  const [amount, setAmount] = useState(initialTx ? String(initialTx.amount) : '');
  const [type, setType] = useState(initialTx?.type || 'expense');
  const [category, setCategory] = useState(initialTx?.category || 'Food');
  const [date, setDate] = useState(
    () => initialTx?.date || new Date().toISOString().slice(0, 10)
  );
  const [status, setStatus] = useState(initialTx?.status || 'Cleared');
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!merchant.trim()) {
      setError('Please enter a merchant or description.');
      return;
    }
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }

    onSave({
      id: initialTx?.id || `tx-${Date.now()}`,
      merchant: merchant.trim(),
      amount: Math.round(numericAmount * 100) / 100,
      type,
      category,
      date,
      status,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="tx-modal-title">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="tx-modal-title" className="modal-title">
            {initialTx ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="Close modal">
            <IconClose />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div>
            <label className="field-label" htmlFor="tx-merchant">
              Merchant / Description
            </label>
            <input
              id="tx-merchant"
              className="input"
              type="text"
              placeholder="e.g. Stripe Payout, Whole Foods"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              autoFocus
            />
          </div>

          <div className="form-row-2">
            <div>
              <label className="field-label" htmlFor="tx-type">
                Type
              </label>
              <select
                id="tx-type"
                className="select"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="tx-amount">
                Amount (USD)
              </label>
              <input
                id="tx-amount"
                className="input"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div>
              <label className="field-label" htmlFor="tx-category">
                Category
              </label>
              <select
                id="tx-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="tx-date">
                Date
              </label>
              <input
                id="tx-date"
                className="input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="tx-status">
              Status
            </label>
            <select
              id="tx-status"
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Cleared">Cleared</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          {error && (
            <p style={{ margin: 0, color: 'var(--danger)', fontSize: '0.84rem', fontWeight: 500 }}>
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {initialTx ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
