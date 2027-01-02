import { useEffect, useState } from 'react';
import type { Transaction } from '../types/transaction';
import { fetchTransactionByID } from '../api/transactions';
import { mapApiTx } from '../utils/riskUtils';
import RiskBadge from './RiskBadge';
import RiskScoreDisplay from './RiskScoreDisplay';

interface Props {
  transactionId: string;
  seed: Transaction;
  onClose: () => void;
}

const RULE_LABELS: Record<string, { icon: string; label: string; detail: string }> = {
  EXCEEDS_USER_LIMIT: {
    icon: '🚨',
    label: 'Exceeded personal limit',
    detail: "Transaction amount is above the customer's configured spending threshold.",
  },
  HIGH_AMOUNT: {
    icon: '💰',
    label: 'Unusually high amount',
    detail: 'The transaction amount is significantly above the peer-group median.',
  },
  HIGH_VELOCITY: {
    icon: '⚡',
    label: 'High transaction velocity',
    detail: 'Multiple transactions from this sender in a short time window.',
  },
  UNUSUAL_COUNTRY: {
    icon: '🌍',
    label: 'Unfamiliar country',
    detail: 'The originating country is inconsistent with prior activity for this customer.',
  },
};

function fallback(rule: string): { icon: string; label: string; detail: string } {
  return {
    icon:   '⚠️',
    label:  rule.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase()),
    detail: 'Custom rule triggered by the fraud engine.',
  };
}

function countryFlag(code: string): string {
  if (!code || code.length !== 2) return '🌐';
  const offset = 0x1F1E6 - 65;
  return (
    String.fromCodePoint(code.toUpperCase().charCodeAt(0) + offset) +
    String.fromCodePoint(code.toUpperCase().charCodeAt(1) + offset)
  );
}

export default function TransactionInvestigationPanel({ transactionId, seed, onClose }: Props) {
  const [tx, setTx]         = useState<Transaction>(seed);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState<string | null>(null);

  useEffect(() => {
    setTx(seed);
    setError(null);
    setLoading(true);

    fetchTransactionByID(transactionId)
      .then((api) => setTx(mapApiTx(api)))
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load transaction');
      })
      .finally(() => setLoading(false));
  }, [transactionId, seed]);

  const date = new Date(tx.timestamp).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const statusMeta: Record<Transaction['status'], { cls: string; label: string }> = {
    approved: { cls: 'chip chip--ok',     label: 'Approved' },
    flagged:  { cls: 'chip chip--warn',   label: 'Flagged for Review' },
    blocked:  { cls: 'chip chip--danger', label: 'Blocked' },
  };

  return (
    <div
      className="modal-backdrop"
      data-testid="investigation-backdrop"
      onClick={onClose}
    >
      <div
        className="modal-panel"
        data-testid="investigation-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Investigation: ${tx.id}`}
      >
        {/* ── Header ── */}
        <div className="modal-header">
          <div>
            <div className="modal-header-label">Transaction Investigation</div>
            <div className="modal-header-id">{tx.id}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            {loading && <div className="spinner" aria-label="Refreshing data" />}
            <button
              className="modal-close-btn"
              data-testid="investigation-close"
              onClick={onClose}
              aria-label="Close investigation panel"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* ── Error ── */}
        {error && (
          <div className="form-alert" style={{ margin: 'var(--space-4) var(--space-6) 0' }}>
            <AlertIcon />
            <span>{error} — showing last known data.</span>
          </div>
        )}

        {/* ── Body ── */}
        <div className="modal-body">

          {/* Section 1: Transaction Info */}
          <div className="modal-section">
            <div className="modal-section-header">Transaction Information</div>
            <div className="modal-section-body">
              <InfoRow label="Transaction ID" value={
                <span className="font-mono" style={{ color: 'var(--accent)', fontSize: 'var(--text-xs)' }}>{tx.id}</span>
              } />
              <InfoRow label="Customer"  value={tx.sender} />
              <InfoRow label="Merchant"  value={tx.receiver} />
              <InfoRow label="Amount" value={
                <span className="font-mono" style={{ fontWeight: 700 }}>
                  {tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}&nbsp;
                  <span style={{ fontWeight: 400, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    {tx.currency}
                  </span>
                </span>
              } />
              <InfoRow label="Country" value={
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span aria-hidden="true">{countryFlag(tx.countryCode)}</span>
                  {tx.countryCode}
                </span>
              } />
              <InfoRow label="Method" value={<span style={{ textTransform: 'capitalize' }}>{tx.type}</span>} />
              <InfoRow label="Timestamp" value={
                <span className="font-mono" style={{ fontSize: 'var(--text-xs)' }}>{date}</span>
              } last />
            </div>
          </div>

          {/* Section 2: Risk Assessment */}
          <div className="modal-section">
            <div className="modal-section-header">Risk Assessment</div>
            <div className="modal-section-body" style={{ paddingTop: 'var(--space-4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)', marginBottom: 'var(--space-4)' }}>
                <RiskScoreDisplay score={tx.riskScore} level={tx.riskLevel} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  <RiskBadge level={tx.riskLevel} score={tx.riskScore} />
                  <span className={statusMeta[tx.status].cls}>
                    <span className="chip-dot" aria-hidden="true" />
                    {statusMeta[tx.status].label}
                  </span>
                </div>
              </div>

              {/* Score bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 6 }}>
                  <span>0</span>
                  <span style={{ fontWeight: 600 }}>Risk Score</span>
                  <span>100</span>
                </div>
                <div style={{ height: 7, background: 'var(--surface-overlay)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}
                  role="progressbar" aria-valuenow={tx.riskScore} aria-valuemin={0} aria-valuemax={100}
                  aria-label="Risk score bar"
                >
                  <div style={{
                    height: '100%',
                    width: `${tx.riskScore}%`,
                    borderRadius: 'var(--radius-pill)',
                    background: tx.riskLevel === 'high'
                      ? 'linear-gradient(90deg, #f97316, #f04444)'
                      : tx.riskLevel === 'medium'
                      ? 'linear-gradient(90deg, #fbbf24, #f97316)'
                      : 'linear-gradient(90deg, #34c77b, #22d3ee)',
                    transition: 'width 0.7s cubic-bezier(0.16,1,0.3,1)',
                  }} />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Triggered Rules */}
          <div className="modal-section">
            <div className="modal-section-header">Triggered Rules</div>
            <div className="modal-section-body">
              {tx.triggeredRules.length === 0 ? (
                <div className="rules-clean">
                  <span aria-hidden="true">✅</span>
                  <span>No rules triggered — transaction looks clean.</span>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', paddingTop: 'var(--space-2)' }}>
                  {tx.triggeredRules.map((rule) => {
                    const { icon, label, detail } = RULE_LABELS[rule] ?? fallback(rule);
                    return (
                      <div key={rule} className="rule-pill">
                        <span className="rule-pill-icon" aria-hidden="true">{icon}</span>
                        <div>
                          <div className="rule-pill-label">{label}</div>
                          <div className="rule-pill-code font-mono">{rule}</div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 3 }}>
                            {detail}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Section 4: Final Decision */}
          <div className="modal-section">
            <div className="modal-section-header">System Decision</div>
            <div className="modal-section-body" style={{ paddingTop: 'var(--space-4)', paddingBottom: 'var(--space-4)' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 'var(--space-4)',
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-md)',
                background: tx.status === 'blocked'
                  ? 'var(--status-danger-bg)'
                  : tx.status === 'flagged'
                  ? 'var(--status-warn-bg)'
                  : 'var(--status-ok-bg)',
                border: `1px solid ${
                  tx.status === 'blocked'
                    ? 'var(--status-danger-border)'
                    : tx.status === 'flagged'
                    ? 'var(--status-warn-border)'
                    : 'var(--status-ok-border)'
                }`,
              }}>
                <span style={{ fontSize: '1.6rem' }} aria-hidden="true">
                  {tx.status === 'blocked' ? '🚫' : tx.status === 'flagged' ? '🔍' : '✅'}
                </span>
                <div>
                  <div style={{
                    fontWeight: 800,
                    fontSize: 'var(--text-md)',
                    letterSpacing: '0.04em',
                    color: tx.status === 'blocked'
                      ? 'var(--status-danger)'
                      : tx.status === 'flagged'
                      ? 'var(--status-warn)'
                      : 'var(--status-ok)',
                  }}>
                    {tx.status.toUpperCase()}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                    {tx.status === 'blocked' ? 'Transaction was blocked automatically'
                     : tx.status === 'flagged' ? 'Requires manual review before proceeding'
                     : 'Transaction cleared all fraud checks'}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

/* ── Helpers ── */

function InfoRow({ label, value, last }: { label: string; value: React.ReactNode; last?: boolean }) {
  return (
    <div className="modal-info-row" style={{ borderTop: last === undefined ? undefined : undefined }}>
      <span className="modal-info-label">{label}</span>
      <span className="modal-info-value">{value}</span>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
      <line x1="2" y1="2" x2="12" y2="12" />
      <line x1="12" y1="2" x2="2" y2="12" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14, flexShrink: 0 }}>
      <path d="M8 1.5 L14.5 13.5 H1.5 Z" />
      <line x1="8" y1="6.5" x2="8" y2="9.5" />
      <circle cx="8" cy="11.5" r="0.5" fill="currentColor" />
    </svg>
  );
}
