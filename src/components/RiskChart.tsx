interface Props {
  low: number;
  medium: number;
  high: number;
}

const LEVELS = [
  { key: 'low',    label: 'Low',    color: '#4ade80', glow: 'rgba(74,222,128,.5)' },
  { key: 'medium', label: 'Medium', color: '#fbbf24', glow: 'rgba(251,191,36,.5)' },
  { key: 'high',   label: 'High',   color: '#f87171', glow: 'rgba(248,113,113,.5)' },
] as const;

/* Build SVG donut from three arcs */
function buildArcs(low: number, med: number, high: number) {
  const total = low + med + high || 1;
  const r = 42;
  const cx = 52, cy = 52;
  const circ = 2 * Math.PI * r;
  const gap = 3; // degrees gap between arcs

  const fracs = [low / total, med / total, high / total];
  const colors = ['#4ade80', '#fbbf24', '#f87171'];
  const glows  = ['rgba(74,222,128,.5)', 'rgba(251,191,36,.5)', 'rgba(248,113,113,.5)'];

  let startAngle = -90; // start at top
  return fracs.map((frac, i) => {
    const degrees = frac * 360 - gap;
    const dashLen = (degrees / 360) * circ;
    const path = { startAngle, dashLen, color: colors[i], glow: glows[i] };
    startAngle += frac * 360;
    return path;
  });
}

export default function RiskChart({ low, medium, high }: Props) {
  const total = low + medium + high || 1;
  const arcs = buildArcs(low, medium, high);
  const r = 42, cx = 52, cy = 52;
  const circ = 2 * Math.PI * r;

  return (
    <div>
      <p className="risk-chart-title">Risk Distribution</p>

      {/* Donut */}
      <div className="donut-wrap">
        <svg width="104" height="104" viewBox="0 0 104 104" style={{ overflow: 'visible', flexShrink: 0 }}>
          <defs>
            <filter id="arc-glow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          {/* track */}
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="10" />

          {arcs.map((a, i) => (
            <g key={i}>
              {/* glow */}
              <circle
                cx={cx} cy={cy} r={r}
                fill="none"
                stroke={a.glow}
                strokeWidth="12"
                strokeDasharray={`${a.dashLen} ${circ}`}
                strokeLinecap="round"
                transform={`rotate(${a.startAngle} ${cx} ${cy})`}
                filter="url(#arc-glow)"
              />
              {/* solid */}
              <circle
                cx={cx} cy={cy} r={r}
                fill="none"
                stroke={a.color}
                strokeWidth="10"
                strokeDasharray={`${a.dashLen} ${circ}`}
                strokeLinecap="round"
                transform={`rotate(${a.startAngle} ${cx} ${cy})`}
              />
            </g>
          ))}

          {/* centre total */}
          <text x={cx} y={cy - 6} textAnchor="middle" fontSize="18" fontWeight="800" fill="#f1f5f9">{total}</text>
          <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9" fill="#94a3b8" letterSpacing="1">TOTAL</text>
        </svg>

        <div className="donut-legend">
          {LEVELS.map((l) => {
            const count = l.key === 'low' ? low : l.key === 'medium' ? medium : high;
            return (
              <div key={l.key} className="donut-legend-item">
                <span className="donut-legend-dot" style={{ backgroundColor: l.color, boxShadow: `0 0 6px ${l.glow}` }} />
                <span style={{ color: l.color, fontWeight: 600, fontSize: '0.72rem' }}>{l.label}</span>
                <span style={{ color: '#94a3b8', fontSize: '0.72rem', marginLeft: 4 }}>
                  {count} ({total ? Math.round((count / total) * 100) : 0}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bar chart */}
      <div style={{ marginTop: 16 }}>
        {LEVELS.map((l) => {
          const count = l.key === 'low' ? low : l.key === 'medium' ? medium : high;
          const pct   = total ? (count / total) * 100 : 0;
          return (
            <div key={l.key} className="risk-bar-row">
              <span className="risk-bar-label" style={{ color: l.color }}>{l.label}</span>
              <div className="risk-bar-track">
                <div
                  className="risk-bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${l.color}80, ${l.color})`,
                    boxShadow: `0 0 8px ${l.glow}`,
                  }}
                />
              </div>
              <span className="risk-bar-count" style={{ color: l.color }}>{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
