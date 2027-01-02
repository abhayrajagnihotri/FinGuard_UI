import type { RiskLevel } from '../types/transaction';

interface Props {
  score: number;
  level: RiskLevel;
  size?: number;
}

const LEVEL_COLORS: Record<RiskLevel, { stroke: string; hex: string }> = {
  low:    { stroke: 'var(--status-ok)',     hex: '#34c77b' },
  medium: { stroke: 'var(--status-warn)',   hex: '#f5a623' },
  high:   { stroke: 'var(--status-danger)', hex: '#f04444' },
};

export default function RiskScoreDisplay({ score, level, size = 88 }: Props) {
  const { hex } = LEVEL_COLORS[level];
  const r = 34;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const filled = (score / 100) * circumference;

  return (
    <div
      data-testid="risk-score-display"
      style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-label={`Risk score: ${score} out of 100`}
        role="img"
        style={{ overflow: 'visible' }}
      >
        {/* Track */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="var(--surface-overlay)"
          strokeWidth="7"
        />
        {/* Arc */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={hex}
          strokeWidth="7"
          strokeDasharray={`${filled} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
          data-testid="risk-arc"
          style={{ transition: 'stroke-dasharray 0.6s cubic-bezier(0.16,1,0.3,1)' }}
        />
        {/* Score text */}
        <text
          x={cx} y={cy + 6}
          textAnchor="middle"
          fontSize="20"
          fontWeight="800"
          fill={hex}
          fontFamily="'JetBrains Mono', monospace"
        >
          {score}
        </text>
      </svg>
      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
        / 100
      </span>
    </div>
  );
}
