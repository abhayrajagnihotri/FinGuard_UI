import { useState } from 'react';
import type { TransactionFormData } from '../types/transaction';

interface Props {
  onSubmit: (data: TransactionFormData) => void;
  loading?: boolean;
  error?: string | null;
}

// These IDs must exist in the users table (seeded via migration).
const KNOWN_CUSTOMERS = [
  { id: 'alice_johnson',    label: 'Alice Johnson'    },
  { id: 'bob_smith',        label: 'Bob Smith'        },
  { id: 'maria_garcia',     label: 'Maria Garcia'     },
  { id: 'james_wilson',     label: 'James Wilson'     },
  { id: 'corp_enterprises', label: 'Corp Enterprises' },
  { id: 'unknown_entity',   label: 'Unknown Entity'   },
];

const EMPTY: TransactionFormData = {
  amount:       '',
  currency:     'USD',
  sender:       'alice_johnson',
  receiver:     '',
  type:         'domestic',
  country_code: 'US',
  description:  '',
};

export default function TransactionForm({ onSubmit, loading = false, error }: Props) {
  const [form, setForm]     = useState<TransactionFormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof TransactionFormData, string>>>({});

  function validate(): boolean {
    const e: Partial<Record<keyof TransactionFormData, string>> = {};
    if (!form.sender.trim())       e.sender       = 'Sender is required';
    if (!form.receiver.trim())     e.receiver     = 'Receiver is required';
    if (!form.country_code.trim()) e.country_code = 'Country code is required';
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) e.amount = 'Enter a valid positive amount';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (validate()) {
      onSubmit(form);
      setForm(EMPTY);
      setErrors({});
    }
  }

  return (
    <form onSubmit={handleSubmit} data-testid="transaction-form" noValidate>
      {/* API error banner */}
      {error && (
        <div className="form-api-error" role="alert">
          ⚠ {error}
        </div>
      )}

      <div className="form-grid">
        {/* Sender — must be a known customer ID */}
        <div className="form-group">
          <label htmlFor="sender" className="form-label">Sender (Customer)</label>
          <select
            id="sender"
            name="sender"
            value={form.sender}
            onChange={(e) => setForm((f) => ({ ...f, sender: e.target.value }))}
            className={`form-select${errors.sender ? ' error' : ''}`}
          >
            {KNOWN_CUSTOMERS.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          {errors.sender && <span className="form-error">{errors.sender}</span>}
        </div>

        {/* Receiver */}
        <div className="form-group">
          <label htmlFor="receiver" className="form-label">Receiver (Merchant ID)</label>
          <input
            id="receiver" name="receiver" type="text"
            placeholder="e.g. merchant_xyz"
            value={form.receiver}
            onChange={(e) => setForm((f) => ({ ...f, receiver: e.target.value }))}
            className={`form-input${errors.receiver ? ' error' : ''}`}
          />
          {errors.receiver && <span className="form-error">{errors.receiver}</span>}
        </div>

        {/* Amount */}
        <div className="form-group">
          <label htmlFor="amount" className="form-label">Amount</label>
          <input
            id="amount" name="amount" type="number"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            className={`form-input${errors.amount ? ' error' : ''}`}
          />
          {errors.amount && <span className="form-error">{errors.amount}</span>}
        </div>

        {/* Currency */}
        <div className="form-group">
          <label htmlFor="currency" className="form-label">Currency</label>
          <select
            id="currency" name="currency"
            value={form.currency}
            onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
            className="form-select"
          >
            {['USD', 'EUR', 'GBP', 'JPY', 'INR'].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Transaction Type */}
        <div className="form-group">
          <label htmlFor="type" className="form-label">Transaction Type</label>
          <select
            id="type" name="type"
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            className="form-select"
          >
            <option value="domestic">Domestic</option>
            <option value="international">International</option>
            <option value="wire">Wire Transfer</option>
            <option value="crypto">Crypto</option>
          </select>
        </div>

        {/* Country Code */}
        <div className="form-group">
          <label htmlFor="country_code" className="form-label">Country Code</label>
          <select
            id="country_code" name="country_code"
            value={form.country_code}
            onChange={(e) => setForm((f) => ({ ...f, country_code: e.target.value }))}
            className={`form-select${errors.country_code ? ' error' : ''}`}
          >
            {[
              ['US', 'United States'],
              ['GB', 'United Kingdom'],
              ['ES', 'Spain'],
              ['IN', 'India'],
              ['RU', 'Russia'],
              ['CN', 'China'],
              ['DE', 'Germany'],
              ['JP', 'Japan'],
            ].map(([code, name]) => (
              <option key={code} value={code}>{code} — {name}</option>
            ))}
          </select>
          {errors.country_code && <span className="form-error">{errors.country_code}</span>}
        </div>

        {/* Description */}
        <div className="form-group full">
          <label htmlFor="description" className="form-label">Description (optional)</label>
          <input
            id="description" name="description" type="text"
            placeholder="Brief note about this transaction"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="form-input"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        data-testid="submit-btn"
        className={`submit-btn${loading ? ' loading' : ''}`}
      >
        {loading ? 'Analyzing Transaction…' : '⚡ Submit Transaction'}
      </button>
    </form>
  );
}
