interface Props {
  low: number;
  medium: number;
  high: number;
}

const LEVELS = [
  { key: 'high',   label: 'High',   color: 'var(--status-danger)', fill: '#f04444' },
  { key: 'medium', label: 'Medium', color: 'var(--status-warn)',   fill: '#f5a623' },
  { key: 'low',    label: 'Low',    color: 'var(--status-ok)',     fill: '#34c77b' },
] as const;

type LevelKey = typeof LEVELS[number]['key'];

function buildDonutArcs(low: number, med: number, high: number) {
  const total = low + med + high || 1;
  const counts: Record<LevelKey, number> = { low, medium: med, high };
  const r = 40;
  const circ = 2 * Math.PI * r;
  const gapDeg = 4;

  let angle = -90;
  return LEVELS.map(({ key, fill }) => {
    const frac   = counts[key] / total;
    const deg    = Math.max(frac * 360 - gapDeg, 0);
    const dash   = (deg / 360) * circ;
    const arc    = { startAngle: angle, dash, fill };
    angle += frac * 360;
    return arc;
  });
}

export default function RiskChart({ low, medium, high }: Props) {
  const total = low + medium + high || 1;
  const arcs  = buildDonutArcs(low, medium, high);
  const cx = 50, cy = 50, r = 40;
  const circ = 2 * Math.PI * r;
  const counts: Record<LevelKey, number> = { low, medium, high };

  return (
    <>
      {/* ── Donut ── */}
      <div className="analytics-section">
        <div className="analytics-section-title">Risk Distribution</div>
        <div className="donut-container">
          <svg
            width="100"
            height="100"
            viewBox="0 0 100 100"
            aria-label={`Risk distribution: ${low} low, ${medium} medium, ${high} high`}
            role="img"
            style={{ overflow: 'visible', flexShrink: 0 }}
          >
            {/* Track */}
            <circle
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke="var(--surface-overlay)"
              strokeWidth="10"
            />
            {/* Arcs */}
            {arcs.map((a, i) => (
              <circle
                key={i}
                cx={cx} cy={cy} r={r}
                fill="none"
                stroke={a.fill}
                strokeWidth="10"
                strokeDasharray={`${a.dash} ${circ}`}
                strokeLinecap="round"
                transform={`rotate(${a.startAngle} ${cx} ${cy})`}
              />
            ))}
            {/* Centre label */}
            <text
              x={cx} y={cy - 5}
              textAnchor="middle"
              fontSize="18"
              fontWeight="800"
              fill="var(--text-primary)"
              fontFamily="'JetBrains Mono', monospace"
            >
              {total}
            </text>
            <text
              x={cx} y={cy + 10}
              textAnchor="middle"
              fontSize="8"
              fill="var(--text-muted)"
              letterSpacing="1"
              textDecoration="none"
            >
              TOTAL
            </text>
          </svg>

          <div className="donut-legend">
            {LEVELS.map(({ key, label, color }) => {
              const count = counts[key];
              const pct   = Math.round((count / total) * 100);
              return (
                <div key={key} className="donut-legend-item">
                  <span className="donut-legend-dot" style={{ backgroundColor: color }} aria-hidden="true" />
                  <span className="donut-legend-label" style={{ color }}>{label}</span>
                  <span className="donut-legend-pct">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Bar chart ── */}
      <div className="analytics-section">
        <div className="analytics-section-title">Breakdown</div>
        {LEVELS.map(({ key, label, color, fill }) => {
          const count = counts[key];
          const pct   = (count / total) * 100;
          return (
            <div key={key} className="dist-bar-row">
              <span className="dist-bar-label" style={{ color }}>{label}</span>
              <div className="dist-bar-track" role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={total} aria-label={`${label} risk count`}>
                <div
                  className="dist-bar-fill"
                  style={{ width: `${pct}%`, background: fill }}
                />
              </div>
              <span className="dist-bar-count" style={{ color }}>{count}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}
