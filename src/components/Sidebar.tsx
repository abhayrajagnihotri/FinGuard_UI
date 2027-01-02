interface Props {
  activeView: 'transactions' | 'new';
  onNav: (view: 'transactions' | 'new') => void;
  highRiskCount: number;
  totalCount: number;
}

export default function Sidebar({ activeView, onNav, highRiskCount, totalCount }: Props) {
  return (
    <nav className="sidebar" aria-label="Primary navigation">
      {/* ── Monitor section ── */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">Monitor</div>
        <div className="sidebar-nav">
          <button
            className={`sidebar-nav-item${activeView === 'transactions' ? ' active' : ''}`}
            onClick={() => onNav('transactions')}
            aria-current={activeView === 'transactions' ? 'page' : undefined}
          >
            <svg className="nav-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1.5" y="3" width="13" height="10" rx="1.5" />
              <line x1="1.5" y1="6.5" x2="14.5" y2="6.5" />
            </svg>
            Transaction Queue
            {highRiskCount > 0 && (
              <span className="nav-badge" aria-label={`${highRiskCount} high risk`}>
                {highRiskCount}
              </span>
            )}
          </button>

          <button
            className="sidebar-nav-item"
            disabled
            style={{ opacity: 0.45, cursor: 'not-allowed' }}
            aria-disabled="true"
            title="Coming soon"
          >
            <svg className="nav-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1.5 11.5 5.5 7 8.5 10 11.5 6 14.5 8.5" />
            </svg>
            Analytics
            <span className="nav-badge neutral" style={{ marginLeft: 'auto' }}>Soon</span>
          </button>

          <button
            className="sidebar-nav-item"
            disabled
            style={{ opacity: 0.45, cursor: 'not-allowed' }}
            aria-disabled="true"
            title="Coming soon"
          >
            <svg className="nav-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 1.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" />
              <path d="M11.2 11.2 L14.5 14.5" />
            </svg>
            Investigation
            <span className="nav-badge neutral" style={{ marginLeft: 'auto' }}>Soon</span>
          </button>
        </div>
      </div>

      <div className="sidebar-divider" />

      {/* ── Actions section ── */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">Actions</div>
        <div className="sidebar-nav">
          <button
            className={`sidebar-nav-item${activeView === 'new' ? ' active' : ''}`}
            onClick={() => onNav('new')}
            aria-current={activeView === 'new' ? 'page' : undefined}
          >
            <svg className="nav-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <line x1="8" y1="2" x2="8" y2="14" />
              <line x1="2" y1="8" x2="14" y2="8" />
            </svg>
            Submit Transaction
          </button>

          <button
            className="sidebar-nav-item"
            disabled
            style={{ opacity: 0.45, cursor: 'not-allowed' }}
            aria-disabled="true"
            title="Coming soon"
          >
            <svg className="nav-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 4h12M4 4V2.5h8V4M6 7.5v4M10 7.5v4" />
              <rect x="2" y="4" width="12" height="10" rx="1" />
            </svg>
            Rule Manager
            <span className="nav-badge neutral" style={{ marginLeft: 'auto' }}>Soon</span>
          </button>
        </div>
      </div>

      <div className="sidebar-divider" />

      {/* ── Summary stats ── */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">This Session</div>
        <div style={{ padding: '0 var(--space-2)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <MiniStat label="Transactions scored" value={totalCount} />
          <MiniStat label="Flagged for review"  value={highRiskCount} danger={highRiskCount > 0} />
        </div>
      </div>

      {/* ── Footer user pill ── */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar" aria-hidden="true">FA</div>
          <div>
            <div className="sidebar-user-name">Fraud Analyst</div>
            <div className="sidebar-user-role">Risk Operations</div>
          </div>
        </div>
      </div>
    </nav>
  );
}

function MiniStat({ label, value, danger }: { label: string; value: number; danger?: boolean }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 'var(--space-2) var(--space-2)',
      borderRadius: 'var(--radius-sm)',
    }}>
      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{label}</span>
      <span style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontVariantNumeric: 'tabular-nums',
        fontSize: 'var(--text-xs)',
        fontWeight: 700,
        color: danger ? 'var(--status-danger)' : 'var(--text-secondary)',
      }}>
        {value}
      </span>
    </div>
  );
}
