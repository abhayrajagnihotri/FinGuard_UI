import { useEffect, useState } from 'react';
import type { Transaction } from '../types/transaction';
import { fetchTransactionByID } from '../api/transactions';
import { mapApiTx } from '../utils/riskUtils';
import RiskBadge from './RiskBadge';
import RiskScoreDisplay from './RiskScoreDisplay';

interface Props {
  transactionId: string;
  /** Seed data already in state — shown immediately while the full fetch loads. */
  seed: Transaction;
  onClose: () => void;
  dark: boolean;
}

/** Human-readable labels for each rule ID the backend emits. */
const RULE_LABELS: Record<string, { icon: string; label: string }> = {
  EXCEEDS_USER_LIMIT: { icon: '🚨', label: 'Amount exceeded personal limit' },
  HIGH_AMOUNT:        { icon: '💰', label: 'High transaction amount' },
  HIGH_VELOCITY:      { icon: '⚡', label: 'Unusual transaction frequency' },
  UNUSUAL_COUNTRY:    { icon: '🌍', label: 'Unusual country for this customer' },
};

function fallbackLabel(rule: string): { icon: string; label: string } {
  return { icon: '⚠️', label: rule.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) };
}

export default function TransactionInvestigationPanel({ transactionId, seed, onClose, dark }: Props) {
  const [tx, setTx] = useState<Transaction>(seed);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* Re-fetch the full record from the backend when the panel opens. */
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

  const date = new Date(tx.timestamp).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const statusColor: Record<Transaction['status'], string> = {
    approved: '#4ade80',
    flagged:  '#fbbf24',
    blocked:  '#f87171',
  };

  const statusLabel: Record<Transaction['status'], string> = {
    approved: '✅ Approved',
    flagged:  '🔍 Flagged for Review',
    blocked:  '🚫 Blocked',
  };

  /* Decide backdrop color by theme */
  const overlay = dark ? 'rgba(0,0,0,0.65)' : 'rgba(0,0,0,0.35)';
  const panelBg = dark ? '#0f172a' : '#ffffff';
  const panelBorder = dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const labelColor = dark ? '#94a3b8' : '#64748b';
  const valueColor = dark ? '#f1f5f9' : '#0f172a';
  const divider = dark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
  const sectionBg = dark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';

  return (
    /* ── Backdrop ── */
    <div
      data-testid="investigation-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: overlay,
        backdropFilter: 'blur(3px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        animation: 'fadeIn .2s ease',
      }}
    >
      {/* ── Panel ── */}
      <div
        data-testid="investigation-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: panelBg,
          border: `1px solid ${panelBorder}`,
          borderRadius: '18px',
          width: '100%',
          maxWidth: '520px',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: dark
            ? '0 24px 80px rgba(0,0,0,.7), 0 0 0 1px rgba(59,130,246,.15)'
            : '0 24px 80px rgba(0,0,0,.18)',
          animation: 'panelSlideUp .28s cubic-bezier(.22,1,.36,1)',
          scrollbarWidth: 'thin',
        }}
      >
        {/* ── Panel header ── */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '20px 24px 16px',
          borderBottom: `1px solid ${divider}`,
          position: 'sticky',
          top: 0,
          background: panelBg,
          zIndex: 2,
          borderRadius: '18px 18px 0 0',
        }}>
          <div>
            <div style={{ fontSize: '0.68rem', color: labelColor, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 4 }}>
              Transaction Investigation
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', fontWeight: 700, color: '#60a5fa' }}>
              {tx.id}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {loading && (
              <div style={{ width: 16, height: 16, border: '2px solid rgba(99,102,241,.3)', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
            )}
            <button
              data-testid="investigation-close"
              onClick={onClose}
              aria-label="Close investigation panel"
              style={{
                background: dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)',
                border: `1px solid ${panelBorder}`,
                color: labelColor,
                borderRadius: '8px',
                width: 30, height: 30,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background .15s',
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {error && (
          <div style={{ margin: '12px 24px', padding: '10px 14px', background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8, color: '#fca5a5', fontSize: '0.82rem' }}>
            ⚠ {error}
          </div>
        )}

        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* ── Section 1: Transaction Information ── */}
          <Section title="Transaction Information" bg={sectionBg} border={divider}>
            <InfoRow label="Transaction ID" value={
              <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#60a5fa' }}>{tx.id}</span>
            } label_c={labelColor} value_c={valueColor} divider={divider} />
            <InfoRow label="Customer ID" value={tx.sender} label_c={labelColor} value_c={valueColor} divider={divider} />
            <InfoRow
              label="Amount"
              value={
                <strong style={{ color: valueColor, fontSize: '1rem' }}>
                  {tx.currency === 'INR' ? '₹' : ''}{tx.amount.toLocaleString('en-IN')}
                  {' '}<span style={{ color: labelColor, fontWeight: 400, fontSize: '0.75rem' }}>{tx.currency}</span>
                </strong>
              }
              label_c={labelColor} value_c={valueColor} divider={divider}
            />
            <InfoRow label="Merchant" value={tx.receiver} label_c={labelColor} value_c={valueColor} divider={divider} />
            <InfoRow label="Country" value={
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ fontSize: '0.95rem' }}>
                  {countryFlag(tx.countryCode)}
                </span>
                {tx.countryCode}
              </span>
            } label_c={labelColor} value_c={valueColor} divider={divider} />
            <InfoRow label="Payment Method" value={
              <span style={{ textTransform: 'capitalize' }}>{tx.type}</span>
            } label_c={labelColor} value_c={valueColor} divider={divider} last />
          </Section>

          {/* ── Section 2: Risk Assessment ── */}
          <Section title="Risk Assessment" bg={sectionBg} border={divider}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0' }}>
              <RiskScoreDisplay score={tx.riskScore} level={tx.riskLevel} />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                <RiskBadge level={tx.riskLevel} score={tx.riskScore} />
                <div style={{ fontSize: '0.68rem', color: labelColor, textTransform: 'uppercase', letterSpacing: '.06em' }}>
                  Decision
                </div>
                <div style={{
                  fontSize: '1.1rem',
                  fontWeight: 800,
                  color: tx.riskLevel === 'high' ? '#f87171' : tx.riskLevel === 'medium' ? '#fbbf24' : '#4ade80',
                  letterSpacing: '.06em',
                }}>
                  {tx.riskLevel.toUpperCase()}
                </div>
              </div>
            </div>
            {/* Score bar */}
            <div style={{ marginTop: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: labelColor, marginBottom: 5 }}>
                <span>0</span><span>Risk Score</span><span>100</span>
              </div>
              <div style={{ height: 8, background: dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${tx.riskScore}%`,
                  borderRadius: 999,
                  background: tx.riskLevel === 'high'
                    ? 'linear-gradient(90deg,#f97316,#ef4444)'
                    : tx.riskLevel === 'medium'
                    ? 'linear-gradient(90deg,#fbbf24,#f97316)'
                    : 'linear-gradient(90deg,#4ade80,#22d3ee)',
                  transition: 'width .8s cubic-bezier(.4,0,.2,1)',
                  boxShadow: tx.riskLevel === 'high' ? '0 0 10px rgba(239,68,68,.5)' : undefined,
                }} />
              </div>
            </div>
          </Section>

          {/* ── Section 3: Triggered Rules ── */}
          <Section title="Triggered Rules" bg={sectionBg} border={divider}>
            {tx.triggeredRules.length === 0 ? (
              <div style={{ padding: '12px 0', textAlign: 'center', color: labelColor, fontSize: '0.8rem' }}>
                ✅ No rules triggered — transaction looks clean.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 4 }}>
                {tx.triggeredRules.map((rule) => {
                  const { icon, label } = RULE_LABELS[rule] ?? fallbackLabel(rule);
                  return (
                    <div
                      key={rule}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 14px',
                        background: dark ? 'rgba(239,68,68,.07)' : 'rgba(239,68,68,.05)',
                        border: '1px solid rgba(239,68,68,.2)',
                        borderRadius: 10,
                        fontSize: '0.82rem',
                        color: valueColor,
                      }}
                    >
                      <span style={{ fontSize: '1rem', flexShrink: 0 }}>{icon}</span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{label}</div>
                        <div style={{ fontSize: '0.68rem', color: labelColor, marginTop: 2, fontFamily: 'monospace' }}>{rule}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Section>

          {/* ── Section 4: Timestamp ── */}
          <Section title="Transaction Timestamp" bg={sectionBg} border={divider}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0' }}>
              <span style={{ fontSize: '1.4rem' }}>🕐</span>
              <div>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: valueColor }}>{date}</div>
                <div style={{ fontSize: '0.68rem', color: labelColor, marginTop: 2 }}>{tx.timestamp}</div>
              </div>
            </div>
          </Section>

          {/* ── Section 5: Final Status ── */}
          <Section title="Final Status" bg={sectionBg} border={divider}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              padding: '14px 0',
              borderRadius: 12,
              background: `${statusColor[tx.status]}12`,
              border: `1px solid ${statusColor[tx.status]}30`,
              marginTop: 4,
            }}>
              <span style={{ fontSize: '1.6rem' }}>{statusLabel[tx.status].split(' ')[0]}</span>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: statusColor[tx.status], letterSpacing: '.04em' }}>
                  {tx.status.toUpperCase()}
                </div>
                <div style={{ fontSize: '0.72rem', color: labelColor, marginTop: 2 }}>
                  {statusLabel[tx.status].slice(statusLabel[tx.status].indexOf(' ') + 1)}
                </div>
              </div>
            </div>
          </Section>

        </div>
      </div>
    </div>
  );
}

/* ── Helper components ── */

function Section({ title, children, bg, border }: {
  title: string;
  children: React.ReactNode;
  bg: string;
  border: string;
}) {
  return (
    <div style={{ borderRadius: 12, border: `1px solid ${border}`, overflow: 'hidden' }}>
      <div style={{
        padding: '10px 16px',
        background: bg,
        borderBottom: `1px solid ${border}`,
        fontSize: '0.68rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '.08em',
        color: '#94a3b8',
      }}>
        {title}
      </div>
      <div style={{ padding: '4px 16px 12px' }}>
        {children}
      </div>
    </div>
  );
}

function InfoRow({ label, value, label_c, value_c, divider, last = false }: {
  label: string;
  value: React.ReactNode;
  label_c: string;
  value_c: string;
  divider: string;
  last?: boolean;
}) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '9px 0',
      borderBottom: last ? 'none' : `1px solid ${divider}`,
      gap: 12,
    }}>
      <span style={{ fontSize: '0.72rem', color: label_c, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: '0.82rem', fontWeight: 500, color: value_c, textAlign: 'right', wordBreak: 'break-all' }}>
        {value}
      </span>
    </div>
  );
}

/** Approximate country flag from ISO 2-char code using regional indicator symbols. */
function countryFlag(code: string): string {
  if (!code || code.length !== 2) return '🌐';
  const offset = 0x1F1E6 - 65;
  return String.fromCodePoint(code.toUpperCase().charCodeAt(0) + offset) +
         String.fromCodePoint(code.toUpperCase().charCodeAt(1) + offset);
}
