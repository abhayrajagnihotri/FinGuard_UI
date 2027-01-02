import { useState, useEffect } from 'react';
import type { Transaction, TransactionFormData } from './types/transaction';
import { getRiskLevel, mapApiTx } from './utils/riskUtils';
import { createTransaction, fetchTransactions } from './api/transactions';
import TransactionForm from './components/TransactionForm';
import TransactionTable from './components/TransactionTable';
import TransactionDetails from './components/TransactionDetails';
import TransactionInvestigationPanel from './components/TransactionInvestigationPanel';
import RiskChart from './components/RiskChart';
import Sidebar from './components/Sidebar';
import './App.css';

type ActiveView = 'transactions' | 'new';

export default function App() {
  const [transactions, setTransactions]     = useState<Transaction[]>([]);
  const [selected, setSelected]             = useState<Transaction | null>(null);
  const [investigating, setInvestigating]   = useState<Transaction | null>(null);
  const [loading, setLoading]               = useState(false);
  const [fetchError, setFetchError]         = useState<string | null>(null);
  const [submitError, setSubmitError]       = useState<string | null>(null);
  const [activeView, setActiveView]         = useState<ActiveView>('transactions');
  const [newId, setNewId]                   = useState<string | undefined>();
  const [theme, setTheme]                   = useState<'dark' | 'light'>('dark');
  const [tableFilter, setTableFilter]       = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [fetchAttempt, setFetchAttempt]         = useState(0);

  /* Apply theme token to html element */
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : '');
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  /* Load transaction history — re-runs when fetchAttempt increments */
  useEffect(() => {
    setIsLoadingHistory(true);
    setFetchError(null);
    fetchTransactions(50)
      .then((apiTxs) => setTransactions(apiTxs.map(mapApiTx)))
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Failed to load transactions';
        setFetchError(msg);
      })
      .finally(() => setIsLoadingHistory(false));
  }, [fetchAttempt]);

  const stats = {
    total:  transactions.length,
    low:    transactions.filter((t) => t.riskLevel === 'low').length,
    medium: transactions.filter((t) => t.riskLevel === 'medium').length,
    high:   transactions.filter((t) => t.riskLevel === 'high').length,
  };

  async function handleSubmit(data: TransactionFormData) {
    setLoading(true);
    setSubmitError(null);
    try {
      const apiTx = await createTransaction({
        customer_id:    data.sender,
        merchant_id:    data.receiver,
        amount_minor:   Math.round(parseFloat(data.amount) * 100),
        currency:       data.currency.toUpperCase(),
        country_code:   data.country_code.toUpperCase(),
        payment_method: data.type,
      });
      const tx = mapApiTx(apiTx);
      setTransactions((prev) => [tx, ...prev]);
      setSelected(tx);
      setInvestigating(tx);
      setNewId(tx.id);
      setActiveView('transactions');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Transaction failed';
      setSubmitError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="app-shell">
        {/* ── Top navigation ── */}
        <header className="topnav" role="banner">
          <a className="brand" href="#" aria-label="FinGuard home">
            <div className="brand-shield" aria-hidden="true">🛡</div>
            <span className="brand-name">FinGuard</span>
            <span className="brand-badge">Fraud Detection</span>
          </a>

          <div className="nav-divider" aria-hidden="true" />

          <div className="live-indicator" role="status" aria-live="polite">
            <span className="live-dot" aria-hidden="true" />
            Live
          </div>

          {/* Global stat pills */}
          <nav className="nav-stats" aria-label="Transaction statistics">
            <NavStat value={stats.total}  label="Total"  />
            <NavStat value={stats.low}    label="Clean"  color="var(--status-ok)"     />
            <NavStat value={stats.medium} label="Review" color="var(--status-warn)"   />
            <NavStat value={stats.high}   label="High"   color="var(--status-danger)" />
          </nav>

          <button
            className="theme-toggle"
            onClick={() => setTheme((t) => t === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            data-testid="theme-toggle"
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </header>

        {/* ── Main 3-column layout ── */}
        <div className="app-main" role="main">

          {/* ── Left sidebar ── */}
          <Sidebar
            activeView={activeView}
            onNav={setActiveView}
            highRiskCount={stats.high}
            totalCount={stats.total}
          />

          {/* ── Center workspace ── */}
          <section className="workspace" aria-label="Transaction workspace">
            {/* Toolbar */}
            <div className="workspace-toolbar">
              {activeView === 'transactions' ? (
                <>
                  <div>
                    <div className="workspace-title">Transaction Queue</div>
                    <div className="workspace-subtitle">
                      {stats.total} transactions · {stats.high} need review
                    </div>
                  </div>
                  <div className="toolbar-spacer" />
                  <button
                    className="btn-secondary"
                    onClick={() => setActiveView('new')}
                    aria-label="Submit a new transaction"
                  >
                    <PlusIcon />
                    New Transaction
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="btn-secondary"
                    onClick={() => setActiveView('transactions')}
                    aria-label="Back to transaction queue"
                  >
                    <ChevronLeftIcon />
                    Back
                  </button>
                  <div>
                    <div className="workspace-title">Submit Transaction</div>
                    <div className="workspace-subtitle">
                      Transaction will be scored in real time
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Content */}
            {activeView === 'transactions' ? (
              <TransactionTable
                transactions={transactions}
                selectedId={selected?.id}
                onSelect={(tx) => { setSelected(tx); setInvestigating(tx); }}
                newId={newId}
                filter={tableFilter}
                onFilterChange={setTableFilter}
                isLoading={isLoadingHistory}
                highCount={stats.high}
                mediumCount={stats.medium}
                fetchError={fetchError}
                onRetry={() => setFetchAttempt((n) => n + 1)}
              />
            ) : (
              <div className="workspace-content">
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Transaction Details</span>
                  </div>
                  <div className="card-body">
                    <TransactionForm
                      onSubmit={handleSubmit}
                      loading={loading}
                      error={submitError}
                    />
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* ── Right detail panel ── */}
          <aside className="detail-panel" aria-label="Transaction details">
            <div className="card-header" style={{ flexShrink: 0 }}>
              <span className="card-title">
                {selected ? 'Transaction Detail' : 'Details'}
              </span>
              {selected && (
                <button
                  className="btn-secondary"
                  onClick={() => setInvestigating(selected)}
                  style={{ fontSize: 'var(--text-xs)', padding: '2px 10px', minHeight: 28 }}
                >
                  Investigate →
                </button>
              )}
            </div>
            <div className="detail-panel-scroll">
              <TransactionDetails
                transaction={selected}
                onClose={() => setSelected(null)}
                onInvestigate={() => selected && setInvestigating(selected)}
              />
              <RiskChart low={stats.low} medium={stats.medium} high={stats.high} />
            </div>
          </aside>

        </div>
      </div>

      {/* ── Investigation Modal ── */}
      {investigating && (
        <TransactionInvestigationPanel
          transactionId={investigating.id}
          seed={investigating}
          onClose={() => setInvestigating(null)}
        />
      )}
    </>
  );
}

/* ── Sub-components ── */

function NavStat({ value, label, color }: { value: number; label: string; color?: string }) {
  return (
    <div className="nav-stat" aria-label={`${label}: ${value}`}>
      <span className="nav-stat-value" style={color ? { color } : undefined}>{value}</span>
      <span className="nav-stat-label">{label}</span>
    </div>
  );
}

/* ── Icons (inline SVG, no dependency) ── */

function SunIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="3" />
      <line x1="8" y1="1" x2="8" y2="2.5" />
      <line x1="8" y1="13.5" x2="8" y2="15" />
      <line x1="1" y1="8" x2="2.5" y2="8" />
      <line x1="13.5" y1="8" x2="15" y2="8" />
      <line x1="3.05" y1="3.05" x2="4.12" y2="4.12" />
      <line x1="11.88" y1="11.88" x2="12.95" y2="12.95" />
      <line x1="3.05" y1="12.95" x2="4.12" y2="11.88" />
      <line x1="11.88" y1="4.12" x2="12.95" y2="3.05" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13.5 10A6 6 0 0 1 6 2.5a6 6 0 1 0 7.5 7.5Z" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
      <line x1="8" y1="2" x2="8" y2="14" />
      <line x1="2" y1="8" x2="14" y2="8" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="10 12 6 8 10 4" />
    </svg>
  );
}

export { getRiskLevel };
