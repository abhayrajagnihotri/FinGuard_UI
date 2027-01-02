import type { RiskLevel } from '../types/transaction';

interface Props {
  level: RiskLevel;
  score?: number;
}

const LEVEL_MAP: Record<RiskLevel, { chipClass: string; label: string }> = {
  low:    { chipClass: 'chip chip--ok',     label: 'Low'    },
  medium: { chipClass: 'chip chip--warn',   label: 'Medium' },
  high:   { chipClass: 'chip chip--danger', label: 'High'   },
};

export default function RiskBadge({ level, score }: Props) {
  const { chipClass, label } = LEVEL_MAP[level];
  return (
    <span data-testid="risk-badge" className={chipClass}>
      <span className="chip-dot" aria-hidden="true" />
      {label}
      {score !== undefined && (
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontVariantNumeric: 'tabular-nums', opacity: 0.8, fontWeight: 500 }}>
          {score}
        </span>
      )}
    </span>
  );
}
