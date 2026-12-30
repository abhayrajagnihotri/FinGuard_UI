import type { Transaction } from '../types/transaction';
import RiskBadge from './RiskBadge';
import RiskScoreDisplay from './RiskScoreDisplay';

interface Props {
  transaction: Transaction | null;
  onClose: () => void;
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="detail-row">
      <span className="detail-label">{label}</span>
      <span className="detail-value">{value}</span>
    </div>
  );
}

export default function TransactionDetails({ transaction, onClose }: Props) {
  if (!transaction) {
    return (
      <div data-testid="details-empty" className="details-empty">
        <span className="details-empty-icon">🔍</span>
        <span>Select a transaction to view details</span>
      </div>
    );
  }

  const date = new Date(transaction.timestamp).toLocaleString();

  return (
    <div data-testid="transaction-details">
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <span style={{ fontFamily: 'monospace', fontSize: '0.9rem', fontWeight: 700, color: '#60a5fa' }}>
          {transaction.id}
        </span>
        <button className="close-btn" onClick={onClose} data-testid="close-details" aria-label="Close details">
          ✕
        </button>
      </div>

      {/* Gauge + badge */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginBottom: 18 }}>
        <RiskScoreDisplay score={transaction.riskScore} level={transaction.riskLevel} />
        <RiskBadge level={transaction.riskLevel} score={transaction.riskScore} />
      </div>

      <Row label="Sender" value={transaction.sender} />
      <Row label="Receiver" value={transaction.receiver} />
      <Row
        label="Amount"
        value={
          <strong style={{ color: '#f1f5f9' }}>
            {transaction.amount.toLocaleString()} {transaction.currency}
          </strong>
        }
      />
      <Row label="Type" value={<span style={{ textTransform: 'capitalize' }}>{transaction.type}</span>} />
      <Row
        label="Status"
        value={
          <span className={`status-chip ${transaction.status}`}>
            {transaction.status.toUpperCase()}
          </span>
        }
      />
      <Row label="Date / Time" value={date} />
      {transaction.description && <Row label="Description" value={transaction.description} />}
    </div>
  );
}
