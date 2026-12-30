import type { RiskLevel } from '../types/transaction';

interface Props {
  level: RiskLevel;
  score?: number;
}

const STYLES: Record<RiskLevel, { color: string; bg: string; glow: string }> = {
  low:    { color: '#4ade80', bg: 'rgba(74,222,128,.1)',   glow: '0 0 10px rgba(74,222,128,.3)' },
  medium: { color: '#fbbf24', bg: 'rgba(251,191,36,.1)',   glow: '0 0 10px rgba(251,191,36,.3)' },
  high:   { color: '#f87171', bg: 'rgba(248,113,113,.1)',  glow: '0 0 10px rgba(248,113,113,.3)' },
};

export default function RiskBadge({ level, score }: Props) {
  const { color, bg, glow } = STYLES[level];
  const label = level.charAt(0).toUpperCase() + level.slice(1);

  return (
    <span
      data-testid="risk-badge"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '3px 10px',
        borderRadius: '999px',
        fontSize: '0.72rem',
        fontWeight: 700,
        letterSpacing: '0.05em',
        color,
        backgroundColor: bg,
        border: `1px solid ${color}40`,
        boxShadow: glow,
      }}
    >
      <span
        style={{
          width: 6, height: 6,
          borderRadius: '50%',
          backgroundColor: color,
          boxShadow: glow,
          display: 'inline-block',
          flexShrink: 0,
        }}
      />
      {label}
      {score !== undefined && (
        <span style={{ opacity: 0.75, fontWeight: 500 }}>({score})</span>
      )}
    </span>
  );
}
