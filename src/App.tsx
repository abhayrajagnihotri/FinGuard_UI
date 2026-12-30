import { useState, useEffect } from 'react';
import type { Transaction, TransactionFormData } from './types/transaction';
import { getRiskLevel, mapApiTx } from './utils/riskUtils';
import { createTransaction, fetchTransactions } from './api/transactions';
import TransactionForm from './components/TransactionForm';
import TransactionTable from './components/TransactionTable';
import TransactionDetails from './components/TransactionDetails';
import TransactionInvestigationPanel from './components/TransactionInvestigationPanel';
import RiskChart from './components/RiskChart';
import './App.css';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selected, setSelected]         = useState<Transaction | null>(null);
  const [investigating, setInvestigating] = useState<Transaction | null>(null);
  const [loading, setLoading]           = useState(false);
  const [fetchError, setFetchError]     = useState<string | null>(null);
  const [submitError, setSubmitError]   = useState<string | null>(null);
  const [activeTab, setActiveTab]       = useState<'form' | 'history'>('form');
  const [newId, setNewId]               = useState<string | undefined>();
  const [dark, setDark]                 = useState(true);

  /* Apply theme class to root element */
  useEffect(() => {
    const root = document.documentElement;
    if (dark) { root.classList.remove('light'); }
    else       { root.classList.add('light');   }
  }, [dark]);

  /* Load transaction history from the Go API on mount */
  useEffect(() => {
    fetchTransactions(50)
      .then((apiTxs) => setTransactions(apiTxs.map(mapApiTx)))
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Failed to load transactions';
        setFetchError(msg);
      });
  }, []);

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
        // amount is in major units (e.g. 50.00 USD); API expects minor units (5000 cents)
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
      setActiveTab('history');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Transaction failed';
      setSubmitError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
    <div className={`app-shell${dark ? '' : ' light'}`}>
      {/* ── Header ── */}
      <header className="app-header">
        <div className="brand">
          <span className="brand-icon">🛡</span>
          <div>
            <div className="brand-name">FinGuard</div>
            <div className="brand-sub">FRAUD DETECTION</div>
          </div>
        </div>
        <div className="live-dot">LIVE</div>
        <div className="header-stats">
          <Stat label="Total"     value={stats.total}  color="#60a5fa" />
          <Stat label="Low Risk"  value={stats.low}    color="#4ade80" />
          <Stat label="Medium"    value={stats.medium} color="#fbbf24" />
          <Stat label="High Risk" value={stats.high}   color="#f87171" />
        </div>
        <button
          className="theme-toggle"
          onClick={() => setDark((d) => !d)}
          aria-label="Toggle theme"
          data-testid="theme-toggle"
        >
          <span className="theme-toggle-icon">{dark ? '☀' : '🌙'}</span>
          {dark ? 'Light' : 'Dark'}
        </button>
      </header>

      {/* ── Global fetch error banner ── */}
      {fetchError && (
        <div className="banner-error" role="alert">
          ⚠ Could not load transactions: {fetchError}
        </div>
      )}

      {/* ── Main ── */}
      <main className="app-main">
        {/* ── Left panel ── */}
        <div className="left-panel">
          <div className="tabs">
            <button
              className={`tab-btn${activeTab === 'form' ? ' active' : ''}`}
              onClick={() => setActiveTab('form')}
            >
              ＋ New Transaction
            </button>
            <button
              className={`tab-btn${activeTab === 'history' ? ' active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              History ({transactions.length})
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'form' ? (
              <div className="card">
                <div className="card-title">Submit Transaction</div>
                <TransactionForm
                  onSubmit={handleSubmit}
                  loading={loading}
                  error={submitError}
                />
              </div>
            ) : (
              <div className="card">
                <div className="card-title">Transaction History</div>
                <TransactionTable
                  transactions={transactions}
                  selectedId={selected?.id}
                  onSelect={(tx) => { setSelected(tx); setInvestigating(tx); }}
                  newId={newId}
                />
              </div>
            )}
          </div>
        </div>

        {/* ── Right panel ── */}
        <aside className="right-panel">
          <div className="card">
            <div className="card-title">Transaction Details</div>
            <div className="details-scroll">
              <TransactionDetails transaction={selected} onClose={() => setSelected(null)} />
            </div>
          </div>
          <div className="card risk-chart-card">
            <div className="chart-scroll">
              <RiskChart low={stats.low} medium={stats.medium} high={stats.high} />
            </div>
          </div>
        </aside>
      </main>
    </div>

    {/* ── Transaction Investigation Panel (modal overlay) ── */}
    {investigating && (
      <TransactionInvestigationPanel
        transactionId={investigating.id}
        seed={investigating}
        onClose={() => setInvestigating(null)}
        dark={dark}
      />
    )}
    </>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="stat-pill" style={{ borderColor: `${color}40` }}>
      <span className="stat-value" style={{ color }}>{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

// Keep getRiskLevel exported so other modules that import it still compile.
export { getRiskLevel };
