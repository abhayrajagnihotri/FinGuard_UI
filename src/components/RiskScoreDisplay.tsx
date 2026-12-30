import type { RiskLevel } from '../types/transaction';

interface Props {
  score: number;
  level: RiskLevel;
}

const COLORS: Record<RiskLevel, { stroke: string; glow: string }> = {
  low:    { stroke: '#4ade80', glow: 'rgba(74,222,128,.5)' },
  medium: { stroke: '#fbbf24', glow: 'rgba(251,191,36,.5)' },
  high:   { stroke: '#f87171', glow: 'rgba(248,113,113,.5)' },
};

export default function RiskScoreDisplay({ score, level }: Props) {
  const { stroke, glow } = COLORS[level];
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const filled = (score / 100) * circumference;

  return (
    <div
      data-testid="risk-score-display"
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
    >
      <svg width="96" height="96" viewBox="0 0 96 96" style={{ overflow: 'visible' }}>
        <defs>
          <filter id="glow-filter">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        {/* Track */}
        <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="8" />
        {/* Glow copy */}
        <circle
          cx="48" cy="48" r={r}
          fill="none"
          stroke={glow}
          strokeWidth="10"
          strokeDasharray={`${filled} ${circumference}`}
          strokeLinecap="round"
          transform="rotate(-90 48 48)"
          filter="url(#glow-filter)"
        />
        {/* Main arc */}
        <circle
          cx="48" cy="48" r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="8"
          strokeDasharray={`${filled} ${circumference}`}
          strokeLinecap="round"
          transform="rotate(-90 48 48)"
          data-testid="risk-arc"
        />
        <text x="48" y="53" textAnchor="middle" fontSize="20" fontWeight="800" fill={stroke}>
          {score}
        </text>
      </svg>
      <span style={{ fontSize: '0.68rem', color: 'var(--muted)', letterSpacing: '.04em' }}>
        RISK SCORE / 100
      </span>
    </div>
  );
}
