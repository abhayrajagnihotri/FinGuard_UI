import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import * as txApi from './api/transactions';

// ── Mock the API module so tests never hit the network ────────────────────────
vi.mock('./api/transactions', () => ({
  fetchTransactions: vi.fn().mockResolvedValue([]),
  createTransaction: vi.fn().mockResolvedValue({
    id:                 'uuid-test-1',
    customer_id:        'alice_johnson',
    merchant_id:        'merchant_xyz',
    amount_minor:       100000,
    currency:           'USD',
    country_code:       'US',
    payment_method:     'domestic',
    risk_score:         15,
    risk_decision:      'approved',
    triggered_rule_ids: [],
    assessed_at:        '2025-01-15T09:00:00Z',
    created_at:         '2025-01-15T09:00:00Z',
  }),
}));

// Helper: fill the receiver + amount fields then click submit.
// Sender is a <select> pre-populated with 'alice_johnson' — no need to change it.
async function submitTransaction(receiver = 'merchant_xyz', amount = '1000') {
  const user = userEvent.setup();
  await user.clear(screen.getByLabelText('Receiver (Merchant ID)'));
  await user.type(screen.getByLabelText('Receiver (Merchant ID)'), receiver);
  await user.clear(screen.getByLabelText('Amount'));
  await user.type(screen.getByLabelText('Amount'), amount);
  await user.click(screen.getByTestId('submit-btn'));
}

describe('App – Dashboard integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(txApi.fetchTransactions).mockResolvedValue([]);
    vi.mocked(txApi.createTransaction).mockResolvedValue({
      id:                 'uuid-test-1',
      customer_id:        'alice_johnson',
      merchant_id:        'merchant_xyz',
      amount_minor:       100000,
      currency:           'USD',
      country_code:       'US',
      payment_method:     'domestic',
      risk_score:         15,
      risk_decision:      'approved',
      triggered_rule_ids: [],
      assessed_at:        '2025-01-15T09:00:00Z',
      created_at:         '2025-01-15T09:00:00Z',
    });
  });

  it('renders the FinGuard brand name', () => {
    render(<App />);
    expect(screen.getByText('FinGuard')).toBeInTheDocument();
  });

  it('renders header stats (Total, Low Risk, etc.)', () => {
    render(<App />);
    expect(screen.getByText('Total')).toBeInTheDocument();
    expect(screen.getByText('Low Risk')).toBeInTheDocument();
    expect(screen.getAllByText('Medium').length).toBeGreaterThan(0);
    expect(screen.getByText('High Risk')).toBeInTheDocument();
  });

  it('shows New Transaction form by default', () => {
    render(<App />);
    expect(screen.getByTestId('transaction-form')).toBeInTheDocument();
  });

  it('switches to History tab and shows the history panel', () => {
    render(<App />);
    fireEvent.click(screen.getByText(/History/));
    // With no transactions loaded, the empty state is shown; the panel itself is present.
    const table = screen.queryByTestId('transaction-table');
    const empty = screen.queryByTestId('empty-table');
    expect(table ?? empty).toBeInTheDocument();
  });

  it('shows details placeholder when nothing is selected initially', () => {
    render(<App />);
    expect(screen.getByTestId('details-empty')).toBeInTheDocument();
  });

  it('submits a transaction and auto-selects it in the details panel', async () => {
    render(<App />);
    await submitTransaction();
    await waitFor(
      () => expect(screen.getByTestId('transaction-details')).toBeInTheDocument(),
      { timeout: 2000 },
    );
    // details show the customer_id from the mocked response
    expect(screen.getByTestId('transaction-details')).toHaveTextContent('alice_johnson');
  });

  it('shows the transaction in the history table after submission', async () => {
    render(<App />);
    await submitTransaction('merchant_xyz', '200');
    await waitFor(
      () => expect(screen.getByTestId('transaction-table')).toBeInTheDocument(),
      { timeout: 2000 },
    );
    expect(screen.getAllByText('alice_johnson').length).toBeGreaterThan(0);
  });

  it('closes details panel when close button is clicked', async () => {
    render(<App />);
    await submitTransaction();
    await waitFor(() => screen.getByTestId('transaction-details'), { timeout: 2000 });
    fireEvent.click(screen.getByTestId('close-details'));
    expect(screen.getByTestId('details-empty')).toBeInTheDocument();
  });

  it('renders the theme toggle button', () => {
    render(<App />);
    expect(screen.getByTestId('theme-toggle')).toBeInTheDocument();
  });

  it('toggles to light mode — button label changes to Dark', () => {
    render(<App />);
    const toggle = screen.getByTestId('theme-toggle');
    expect(toggle).toHaveTextContent('Light');
    fireEvent.click(toggle);
    expect(toggle).toHaveTextContent('Dark');
  });

  it('toggles back to dark mode on second click', () => {
    render(<App />);
    const toggle = screen.getByTestId('theme-toggle');
    fireEvent.click(toggle);
    fireEvent.click(toggle);
    expect(toggle).toHaveTextContent('Light');
  });

  it('applies .light class to shell when toggled', () => {
    render(<App />);
    const toggle = screen.getByTestId('theme-toggle');
    const shell  = document.querySelector('.app-shell')!;
    expect(shell.classList.contains('light')).toBe(false);
    fireEvent.click(toggle);
    expect(shell.classList.contains('light')).toBe(true);
  });
});
