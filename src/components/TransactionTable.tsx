import { useRef } from 'react';
import type { Transaction } from '../types/transaction';
import RiskBadge from './RiskBadge';

type Filter = 'all' | 'low' | 'medium' | 'high';

interface Props {
  transactions: Transaction[];
  selectedId?: string;
  onSelect: (tx: Transaction) => void;
  newId?: string;
  filter?: Filter;
  onFilterChange?: (f: Filter) => void;
  isLoading?: boolean;
  highCount?: number;
  mediumCount?: number;
  fetchError?: string | null;
  onRetry?: () => void;
}

const FILTER_OPTIONS: { key: Filter; label: string }[] = [
  { key: 'all',    label: 'All'    },
  { key: 'high',   label: 'High'   },
  { key: 'medium', label: 'Medium' },
  { key: 'low',    label: 'Low'    },
];

export default function TransactionTable({
  transactions,
  selectedId,
  onSelect,
  newId,
  filter = 'all',
  onFilterChange = () => {},
  isLoading = false,
  fetchError,
  onRetry,
}: Props) {
  const prevLen = useRef(transactions.length);

  const filtered = filter === 'all'
    ? transactions
    : transactions.filter((t) => t.riskLevel === filter);

  /* Track if a new row was just prepended */
  const isNewBatch = transactions.length > prevLen.current;
  if (isNewBatch) prevLen.current = transactions.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      {/* ── Filter bar — hidden during error ── */}
      {!fetchError && (
        <div className="table-filters" role="group" aria-label="Filter transactions by risk level">
          {FILTER_OPTIONS.map(({ key, label }) => (
            <button
              key={key}
              className={`filter-chip${filter === key ? ` active-${key}` : ''}`}
              onClick={() => onFilterChange(key)}
              aria-pressed={filter === key}
            >
              {label}
              {key !== 'all' && (
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontVariantNumeric: 'tabular-nums' }}>
                  {transactions.filter((t) => t.riskLevel === key).length}
                </span>
              )}
            </button>
          ))}
          <span style={{ marginLeft: 'auto', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* ── Table ── */}
      <div className="table-container">
        {isLoading ? (
          <SkeletonTable />
        ) : fetchError ? (
          <FetchErrorState message={fetchError} onRetry={onRetry} />
        ) : filtered.length === 0 ? (
          <EmptyState filter={filter} onClear={() => onFilterChange('all')} hasTransactions={transactions.length > 0} />
        ) : (
          <table data-testid="transaction-table" className="data-table">
            <thead>
              <tr>
                <th scope="col">Transaction ID</th>
                <th scope="col">Sender</th>
                <th scope="col">Receiver</th>
                <th scope="col">Amount</th>
                <th scope="col">Type</th>
                <th scope="col">Risk</th>
                <th scope="col">Status</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tx, idx) => {
                const isSelected = tx.id === selectedId;
                const isLatest   = idx === 0 && tx.id === newId && isNewBatch;
                return (
                  <tr
                    key={tx.id}
                    data-testid={`row-${tx.id}`}
                    className={[
                      'table-row',
                      isSelected ? 'selected' : '',
                      isLatest   ? 'row-new'  : '',
                    ].filter(Boolean).join(' ')}
                    onClick={() => onSelect(tx)}
                    tabIndex={0}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(tx)}
                    aria-selected={isSelected}
                    role="row"
                  >
                    <td>
                      <span className="cell-id font-mono">{tx.id}</span>
                    </td>
                    <td className="cell-muted">{tx.sender}</td>
                    <td className="cell-muted">{tx.receiver}</td>
                    <td>
                      <span className="cell-amount font-mono">
                        {tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="cell-amount-currency">{tx.currency}</span>
                    </td>
                    <td className="cell-muted cell-capitalize">{tx.type}</td>
                    <td>
                      <RiskBadge level={tx.riskLevel} score={tx.riskScore} />
                    </td>
                    <td>
                      <StatusChip status={tx.status} />
                    </td>
                    <td>
                      <button
                        className="row-action-btn"
                        data-testid={`view-btn-${tx.id}`}
                        onClick={(e) => { e.stopPropagation(); onSelect(tx); }}
                        aria-label={`View details for ${tx.id}`}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatusChip({ status }: { status: Transaction['status'] }) {
  const map: Record<Transaction['status'], { cls: string; label: string }> = {
    approved: { cls: 'chip chip--ok',      label: 'Approved' },
    flagged:  { cls: 'chip chip--warn',    label: 'Flagged'  },
    blocked:  { cls: 'chip chip--danger',  label: 'Blocked'  },
  };
  const { cls, label } = map[status];
  return (
    <span className={cls}>
      <span className="chip-dot" aria-hidden="true" />
      {label}
    </span>
  );
}

function FetchErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const isNetworkError = /fetch|network|failed to fetch/i.test(message);

  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--space-5)',
        padding: 'var(--space-10) var(--space-8)',
        textAlign: 'center',
      }}
    >
      {/* Icon */}
      <div style={{
        width: 52,
        height: 52,
        borderRadius: '50%',
        background: 'var(--status-danger-bg)',
        border: '1px solid var(--status-danger-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="var(--status-danger)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 2 L20.5 19 H1.5 Z" />
          <line x1="11" y1="9" x2="11" y2="13" />
          <circle cx="11" cy="16" r="0.7" fill="var(--status-danger)" />
        </svg>
      </div>

      {/* Heading + body */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <h3 style={{
          fontSize: 'var(--text-md)',
          fontWeight: 700,
          color: 'var(--text-primary)',
          margin: 0,
        }}>
          {isNetworkError ? 'Backend unreachable' : 'Failed to load transactions'}
        </h3>
        <p style={{
          fontSize: 'var(--text-sm)',
          color: 'var(--text-muted)',
          maxWidth: '38ch',
          lineHeight: 1.6,
          margin: '0 auto',
        }}>
          {isNetworkError
            ? 'The API server isn\'t responding. Make sure the backend is running on the expected port, then try again.'
            : message}
        </p>

        {/* Collapsible technical detail */}
        {isNetworkError && (
          <p style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 'var(--space-1)',
            margin: '0 auto',
            fontSize: 'var(--text-xs)',
            color: 'var(--text-muted)',
          }}>
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <rect x="1" y="3" width="10" height="7" rx="1" />
              <path d="M4 3V2a2 2 0 0 1 4 0v1" />
            </svg>
            Technical detail:&nbsp;
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontVariantNumeric: 'tabular-nums' }}>
              {message}
            </span>
          </p>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        {onRetry && (
          <button
            className="btn-primary"
            onClick={onRetry}
            style={{ width: 'auto', minHeight: 38, padding: '0 var(--space-5)' }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1.5 8A6.5 6.5 0 0 1 14 5.5" />
              <polyline points="14 2 14 6 10 6" />
              <path d="M14.5 8A6.5 6.5 0 0 1 2 10.5" />
              <polyline points="2 14 2 10 6 10" />
            </svg>
            Try again
          </button>
        )}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
          style={{ textDecoration: 'none' }}
        >
          View docs
        </a>
      </div>

      {/* Suggested checks */}
      <div style={{
        background: 'var(--surface-raised)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-4) var(--space-5)',
        textAlign: 'left',
        maxWidth: 380,
        width: '100%',
      }}>
        <p style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 'var(--space-3)' }}>
          Quick checks
        </p>
        {[
          'Go API server is running on port 8080',
          'No CORS policy blocking the request',
          'Database migrations have been applied',
        ].map((tip) => (
          <div key={tip} style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 'var(--space-2)',
            padding: 'var(--space-2) 0',
            fontSize: 'var(--text-sm)',
            color: 'var(--text-secondary)',
            borderTop: '1px solid var(--border-subtle)',
          }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true">
              <circle cx="7" cy="7" r="5.5" />
              <line x1="7" y1="5" x2="7" y2="7.5" />
              <circle cx="7" cy="9.5" r="0.5" fill="var(--text-muted)" />
            </svg>
            {tip}
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ filter, onClear, hasTransactions }: { filter: Filter; onClear: () => void; hasTransactions: boolean }) {
  const isFiltered = filter !== 'all';
  return (
    <div data-testid="empty-table" className="table-empty">
      <div className="table-empty-icon" aria-hidden="true">
        <InboxIcon />
      </div>
      <h3>{isFiltered ? `No ${filter}-risk transactions` : 'No transactions yet'}</h3>
      <p>
        {isFiltered && hasTransactions
          ? `There are no transactions matching the "${filter}" filter.`
          : 'Submit a transaction to see it scored here in real time.'}
      </p>
      {isFiltered && hasTransactions && (
        <button className="btn-secondary" onClick={onClear}>
          Clear filter
        </button>
      )}
    </div>
  );
}

function SkeletonTable() {
  const widths = [
    ['80px', '90px', '100px', '70px', '60px', '64px', '60px'],
    ['76px', '80px',  '95px', '72px', '52px', '64px', '60px'],
    ['82px', '95px',  '88px', '64px', '68px', '64px', '60px'],
    ['78px', '85px', '102px', '68px', '60px', '64px', '60px'],
    ['84px', '78px',  '92px', '74px', '64px', '64px', '60px'],
  ];
  return (
    <table className="data-table" aria-busy="true" aria-label="Loading transactions">
      <thead>
        <tr>
          {['Transaction ID','Sender','Receiver','Amount','Type','Risk','Status',''].map((h, i) => (
            <th key={i}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {widths.map((row, i) => (
          <tr key={i} className="skeleton-row">
            {row.map((w, j) => (
              <td key={j} style={{ paddingTop: 19, paddingBottom: 19 }}>
                <span
                  className="skeleton-cell"
                  style={{ width: w, animationDelay: `${(i * 7 + j) * 40}ms` }}
                />
              </td>
            ))}
            <td />
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function InboxIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7h14l-2 8H5L3 7Z" />
      <path d="M3 7l2-4h10l2 4" />
      <path d="M7.5 12h5" />
    </svg>
  );
}
