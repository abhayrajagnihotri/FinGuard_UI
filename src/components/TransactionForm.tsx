import { useState } from 'react';
import type { TransactionFormData } from '../types/transaction';

interface Props {
  onSubmit: (data: TransactionFormData) => void;
  loading?: boolean;
  error?: string | null;
}

const KNOWN_CUSTOMERS = [
  { id: 'alice_johnson',    label: 'Alice Johnson'    },
  { id: 'bob_smith',        label: 'Bob Smith'        },
  { id: 'maria_garcia',     label: 'Maria Garcia'     },
  { id: 'james_wilson',     label: 'James Wilson'     },
  { id: 'corp_enterprises', label: 'Corp Enterprises' },
  { id: 'unknown_entity',   label: 'Unknown Entity'   },
];

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'INR'];

const PAYMENT_METHODS = [
  { value: 'domestic',      label: 'Domestic Transfer'   },
  { value: 'international', label: 'International Wire'  },
  { value: 'wire',          label: 'Wire Transfer'       },
  { value: 'crypto',        label: 'Crypto'              },
];

const COUNTRIES: [string, string][] = [
  ['US', 'United States'],
  ['GB', 'United Kingdom'],
  ['DE', 'Germany'],
  ['ES', 'Spain'],
  ['IN', 'India'],
  ['JP', 'Japan'],
  ['CN', 'China'],
  ['RU', 'Russia'],
];

const EMPTY: TransactionFormData = {
  amount: '', currency: 'USD', sender: 'alice_johnson',
  receiver: '', type: 'domestic', country_code: 'US', description: '',
};

type Errs = Partial<Record<keyof TransactionFormData, string>>;

export default function TransactionForm({ onSubmit, loading = false, error }: Props) {
  const [form, setForm]   = useState<TransactionFormData>(EMPTY);
  const [errs, setErrs]   = useState<Errs>({});

  function set<K extends keyof TransactionFormData>(key: K, val: TransactionFormData[K]) {
    setForm((f) => ({ ...f, [key]: val }));
    if (errs[key]) setErrs((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const e: Errs = {};
    if (!form.sender.trim())       e.sender       = 'Select a sender';
    if (!form.receiver.trim())     e.receiver     = 'Receiver is required';
    if (!form.country_code.trim()) e.country_code = 'Select a country';
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) e.amount = 'Enter a positive amount';
    setErrs(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (validate()) {
      onSubmit(form);
      setForm(EMPTY);
      setErrs({});
    }
  }

  const currencySymbol: Record<string, string> = {
    USD: '$', EUR: '€', GBP: '£', JPY: '¥', INR: '₹',
  };
  const symbol = currencySymbol[form.currency] ?? '';

  return (
    <form onSubmit={handleSubmit} data-testid="transaction-form" noValidate>
      {error && (
        <div className="form-alert" role="alert">
          <AlertIcon />
          <span>{error}</span>
        </div>
      )}

      {/* ── Parties ── */}
      <div className="form-section-title">Parties</div>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="sender" className="form-label">
            Sender <span aria-hidden="true" style={{ color: 'var(--status-danger)' }}>*</span>
          </label>
          <select
            id="sender" name="sender"
            value={form.sender}
            onChange={(e) => set('sender', e.target.value)}
            className={`form-control${errs.sender ? ' is-error' : ''}`}
            aria-describedby={errs.sender ? 'sender-err' : undefined}
          >
            {KNOWN_CUSTOMERS.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          {errs.sender && <span id="sender-err" className="form-error-msg"><WarnIcon />{errs.sender}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="receiver" className="form-label">
            Receiver <span aria-hidden="true" style={{ color: 'var(--status-danger)' }}>*</span>
          </label>
          <input
            id="receiver" name="receiver" type="text"
            placeholder="merchant_xyz"
            value={form.receiver}
            onChange={(e) => set('receiver', e.target.value)}
            className={`form-control${errs.receiver ? ' is-error' : ''}`}
            aria-describedby={errs.receiver ? 'receiver-err' : undefined}
            autoComplete="off"
          />
          {errs.receiver && <span id="receiver-err" className="form-error-msg"><WarnIcon />{errs.receiver}</span>}
        </div>
      </div>

      {/* ── Amount & Currency ── */}
      <div className="form-section-title">Amount</div>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="amount" className="form-label">
            Amount <span aria-hidden="true" style={{ color: 'var(--status-danger)' }}>*</span>
          </label>
          <div className="amount-field">
            <span className="currency-prefix" aria-hidden="true">{symbol}</span>
            <input
              id="amount" name="amount" type="number"
              placeholder="0.00"
              min="0.01" step="0.01"
              value={form.amount}
              onChange={(e) => set('amount', e.target.value)}
              className={`form-control${errs.amount ? ' is-error' : ''}`}
              aria-describedby={errs.amount ? 'amount-err' : 'amount-hint'}
              inputMode="decimal"
            />
          </div>
          {errs.amount
            ? <span id="amount-err" className="form-error-msg"><WarnIcon />{errs.amount}</span>
            : <span id="amount-hint" className="form-hint">In major currency units (e.g. 50.00)</span>
          }
        </div>

        <div className="form-field">
          <label htmlFor="currency" className="form-label">Currency</label>
          <select
            id="currency" name="currency"
            value={form.currency}
            onChange={(e) => set('currency', e.target.value)}
            className="form-control"
          >
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* ── Routing ── */}
      <div className="form-section-title">Routing</div>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="type" className="form-label">Payment Method</label>
          <select
            id="type" name="type"
            value={form.type}
            onChange={(e) => set('type', e.target.value)}
            className="form-control"
          >
            {PAYMENT_METHODS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="country_code" className="form-label">
            Origin Country <span aria-hidden="true" style={{ color: 'var(--status-danger)' }}>*</span>
          </label>
          <select
            id="country_code" name="country_code"
            value={form.country_code}
            onChange={(e) => set('country_code', e.target.value)}
            className={`form-control${errs.country_code ? ' is-error' : ''}`}
            aria-describedby={errs.country_code ? 'country-err' : undefined}
          >
            {COUNTRIES.map(([code, name]) => (
              <option key={code} value={code}>{code} — {name}</option>
            ))}
          </select>
          {errs.country_code && (
            <span id="country-err" className="form-error-msg"><WarnIcon />{errs.country_code}</span>
          )}
        </div>

        <div className="form-field form-col-span-2">
          <label htmlFor="description" className="form-label">Note <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(optional)</span></label>
          <input
            id="description" name="description" type="text"
            placeholder="Brief note about this transaction"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            className="form-control"
          />
        </div>
      </div>

      <div style={{ marginTop: 'var(--space-6)' }}>
        <button
          type="submit"
          disabled={loading}
          data-testid="submit-btn"
          className={`btn-primary${loading ? ' is-loading' : ''}`}
          aria-busy={loading}
        >
          {loading ? (
            <>
              <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} aria-hidden="true" />
              Analyzing…
            </>
          ) : (
            <>
              <SubmitIcon />
              Submit &amp; Score Transaction
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function WarnIcon() {
  return (
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ width: 11, height: 11, flexShrink: 0 }}>
      <circle cx="6" cy="6" r="5" />
      <line x1="6" y1="4" x2="6" y2="6.5" />
      <circle cx="6" cy="8.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14, flexShrink: 0, marginTop: 1 }}>
      <path d="M8 1.5 L14.5 13.5 H1.5 Z" />
      <line x1="8" y1="6.5" x2="8" y2="9.5" />
      <circle cx="8" cy="11.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

function SubmitIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ width: 15, height: 15 }}>
      <line x1="8" y1="2" x2="8" y2="10" />
      <polyline points="5 7 8 10 11 7" />
      <line x1="3" y1="13" x2="13" y2="13" />
    </svg>
  );
}
