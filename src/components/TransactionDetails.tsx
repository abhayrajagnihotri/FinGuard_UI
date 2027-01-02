import type { Transaction } from '../types/transaction';
import RiskBadge from './RiskBadge';
import RiskScoreDisplay from './RiskScoreDisplay';

interface Props {
  transaction: Transaction | null;
  onClose: () => void;
  onInvestigate?: () => void;
}

export default function TransactionDetails({ transaction, onClose, onInvestigate }: Props) {
  if (!transaction) {
    return (
      <div data-testid="details-empty" className="detail-empty">
        <div className="detail-empty-icon" aria-hidden="true">
          <SelectIcon />
        </div>
        <h4>Nothing selected</h4>
        <p>Click any transaction in the queue to see its details here.</p>
      </div>
    );
  }

  const date = new Date(transaction.timestamp).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div data-testid="transaction-details">
      {/* ── Header ── */}
      <div className="detail-section" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
        <span className="cell-id font-mono" style={{ fontSize: 'var(--text-sm)' }}>
          {transaction.id}
        </span>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {onInvestigate && (
            <button
              className="btn-secondary"
              onClick={onInvestigate}
              style={{ fontSize: 'var(--text-xs)', padding: '2px 10px', minHeight: 28 }}
            >
              Investigate
            </button>
          )}
          <button
            className="btn-secondary"
            onClick={onClose}
            data-testid="close-details"
            aria-label="Close transaction details"
            style={{ fontSize: 'var(--text-xs)', padding: '2px 8px', minHeight: 28 }}
          >
            ✕
          </button>
        </div>
      </div>

      {/* ── Risk gauge ── */}
      <div className="detail-section">
        <div className="risk-gauge-wrap">
          <RiskScoreDisplay score={transaction.riskScore} level={transaction.riskLevel} />
          <div className="risk-gauge-meta">
            <div className="risk-gauge-score" style={{ color: riskColor(transaction.riskLevel) }}>
              {transaction.riskScore}
            </div>
            <div className="risk-gauge-label">Risk Score</div>
            <RiskBadge level={transaction.riskLevel} />
            <StatusChip status={transaction.status} />
          </div>
        </div>
      </div>

      {/* ── Transaction info ── */}
      <div className="detail-section">
        <div className="detail-section-title">Transaction</div>
        <DetailRow label="Sender"   value={transaction.sender} />
        <DetailRow label="Receiver" value={transaction.receiver} />
        <DetailRow
          label="Amount"
          value={
            <span className="font-mono" style={{ fontWeight: 700 }}>
              {transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}&nbsp;
              <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                {transaction.currency}
              </span>
            </span>
          }
        />
        <DetailRow label="Type"    value={<span style={{ textTransform: 'capitalize' }}>{transaction.type}</span>} />
        <DetailRow label="Country" value={
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span aria-hidden="true">{countryFlag(transaction.countryCode)}</span>
            {transaction.countryCode}
          </span>
        } />
        <DetailRow label="Time" value={
          <span className="font-mono" style={{ fontSize: 'var(--text-xs)' }}>{date}</span>
        } />
        {transaction.description && (
          <DetailRow label="Note" value={transaction.description} />
        )}
      </div>

      {/* ── Triggered rules ── */}
      {transaction.triggeredRules.length > 0 && (
        <div className="detail-section">
          <div className="detail-section-title">Triggered Rules</div>
          {transaction.triggeredRules.map((r) => (
            <div key={r} style={{ marginBottom: 'var(--space-2)', fontSize: 'var(--text-xs)' }}>
              <span className="chip chip--danger">{r.replace(/_/g, ' ')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="detail-row">
      <span className="detail-label">{label}</span>
      <span className="detail-value">{value}</span>
    </div>
  );
}

function StatusChip({ status }: { status: Transaction['status'] }) {
  const map: Record<Transaction['status'], { cls: string; label: string }> = {
    approved: { cls: 'chip chip--ok',     label: 'Approved' },
    flagged:  { cls: 'chip chip--warn',   label: 'Flagged'  },
    blocked:  { cls: 'chip chip--danger', label: 'Blocked'  },
  };
  const { cls, label } = map[status];
  return (
    <span className={cls}>
      <span className="chip-dot" aria-hidden="true" />
      {label}
    </span>
  );
}

function riskColor(level: Transaction['riskLevel']) {
  return level === 'high' ? 'var(--status-danger)'
       : level === 'medium' ? 'var(--status-warn)'
       : 'var(--status-ok)';
}

function countryFlag(code: string): string {
  if (!code || code.length !== 2) return '🌐';
  const offset = 0x1F1E6 - 65;
  return (
    String.fromCodePoint(code.toUpperCase().charCodeAt(0) + offset) +
    String.fromCodePoint(code.toUpperCase().charCodeAt(1) + offset)
  );
}

function SelectIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="14" height="10" rx="1.5" />
      <line x1="7" y1="9" x2="13" y2="9" />
      <line x1="7" y1="12" x2="11" y2="12" />
    </svg>
  );
}
