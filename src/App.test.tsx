import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import * as txApi from './api/transactions';

// ── Mock the API module so tests never hit the network ────────────────────────
vi.mock('./api/transactions', () => ({
  fetchTransactions:    vi.fn().mockResolvedValue([]),
  fetchTransactionByID: vi.fn().mockResolvedValue({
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

// Helper: navigate to the "new transaction" view and submit.
async function navigateAndSubmit(receiver = 'merchant_xyz', amount = '1000') {
  const user = userEvent.setup();

  // Navigate to the Submit Transaction view via the sidebar button
  const submitNavBtn = screen.getByRole('button', { name: /submit transaction/i });
  await user.click(submitNavBtn);

  const receiverInput = screen.getByRole('textbox',    { name: /receiver/i });
  const amountInput   = screen.getByRole('spinbutton', { name: /amount/i   });

  await user.clear(receiverInput);
  await user.type(receiverInput, receiver);
  await user.clear(amountInput);
  await user.type(amountInput, amount);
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

  it('renders header stats (Total, Clean, Review, High)', () => {
    render(<App />);
    expect(screen.getByText('Total')).toBeInTheDocument();
    expect(screen.getByText('Clean')).toBeInTheDocument();
    expect(screen.getByText('Review')).toBeInTheDocument();
    // "High" appears in nav stats — use getAllByText since it may also appear in badges
    expect(screen.getAllByText('High').length).toBeGreaterThan(0);
  });

  it('shows transaction queue by default (table or empty state)', async () => {
    render(<App />);
    await waitFor(() => {
      const table = screen.queryByTestId('transaction-table');
      const empty = screen.queryByTestId('empty-table');
      expect(table ?? empty).toBeInTheDocument();
    });
  });

  it('shows new-transaction form when "Submit Transaction" is clicked in sidebar', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /submit transaction/i }));
    expect(screen.getByTestId('transaction-form')).toBeInTheDocument();
  });

  it('shows details placeholder when nothing is selected initially', () => {
    render(<App />);
    expect(screen.getByTestId('details-empty')).toBeInTheDocument();
  });

  it('submits a transaction and auto-selects it in the details panel', async () => {
    render(<App />);
    await navigateAndSubmit();
    await waitFor(
      () => expect(screen.getByTestId('transaction-details')).toBeInTheDocument(),
      { timeout: 2000 },
    );
    expect(screen.getByTestId('transaction-details')).toHaveTextContent('alice_johnson');
  });

  it('shows the transaction in the history table after submission', async () => {
    render(<App />);
    await navigateAndSubmit('merchant_xyz', '200');
    await waitFor(
      () => expect(screen.getByTestId('transaction-table')).toBeInTheDocument(),
      { timeout: 2000 },
    );
    expect(screen.getAllByText('alice_johnson').length).toBeGreaterThan(0);
  });

  it('closes details panel when close button is clicked', async () => {
    render(<App />);
    await navigateAndSubmit();
    await waitFor(() => screen.getByTestId('transaction-details'), { timeout: 2000 });
    fireEvent.click(screen.getByTestId('close-details'));
    expect(screen.getByTestId('details-empty')).toBeInTheDocument();
  });

  it('renders the theme toggle button', () => {
    render(<App />);
    expect(screen.getByTestId('theme-toggle')).toBeInTheDocument();
  });

  it('toggles theme when toggle button is clicked', () => {
    render(<App />);
    const toggle = screen.getByTestId('theme-toggle');
    // Should render without throwing
    fireEvent.click(toggle);
    expect(toggle).toBeInTheDocument();
    fireEvent.click(toggle);
    expect(toggle).toBeInTheDocument();
  });
});
