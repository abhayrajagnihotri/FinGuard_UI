import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TransactionForm from './TransactionForm';

// Helper: fills only the free-text fields that must be non-empty.
// Sender is a <select> pre-populated with 'alice_johnson', so it's valid by default.
async function fillAndSubmit(overrides: { receiver?: string; amount?: string } = {}) {
  const user = userEvent.setup();
  const receiver = overrides.receiver ?? 'merchant_xyz';
  const amount   = overrides.amount   ?? '500';

  if (receiver !== undefined) {
    const receiverInput = screen.getByRole('textbox', { name: /receiver/i });
    await user.clear(receiverInput);
    if (receiver) await user.type(receiverInput, receiver);
  }

  if (amount !== undefined) {
    const amountInput = screen.getByRole('spinbutton', { name: /amount/i });
    await user.clear(amountInput);
    if (amount) await user.type(amountInput, amount);
  }

  await user.click(screen.getByTestId('submit-btn'));
}

describe('TransactionForm', () => {
  it('renders all form fields', () => {
    render(<TransactionForm onSubmit={vi.fn()} />);
    expect(screen.getByRole('combobox', { name: /sender/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox',  { name: /receiver/i })).toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: /amount/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /currency/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /payment method/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /origin country/i })).toBeInTheDocument();
    expect(screen.getByTestId('submit-btn')).toBeInTheDocument();
  });

  it('calls onSubmit with correct data when form is valid', async () => {
    const onSubmit = vi.fn();
    render(<TransactionForm onSubmit={onSubmit} />);
    await fillAndSubmit({ receiver: 'merchant_xyz', amount: '500' });
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        sender:   'alice_johnson',
        receiver: 'merchant_xyz',
        amount:   '500',
      }),
    );
  });

  it('shows error when receiver is empty', async () => {
    render(<TransactionForm onSubmit={vi.fn()} />);
    await fillAndSubmit({ receiver: '' });
    expect(await screen.findByText('Receiver is required')).toBeInTheDocument();
  });

  it('shows error when amount is invalid', async () => {
    render(<TransactionForm onSubmit={vi.fn()} />);
    await fillAndSubmit({ amount: '-50' });
    expect(await screen.findByText('Enter a positive amount')).toBeInTheDocument();
  });

  it('does not call onSubmit when receiver is missing', async () => {
    const onSubmit = vi.fn();
    render(<TransactionForm onSubmit={onSubmit} />);
    fireEvent.click(screen.getByTestId('submit-btn'));
    await waitFor(() => expect(onSubmit).not.toHaveBeenCalled());
  });

  it('renders loading state when loading=true', () => {
    render(<TransactionForm onSubmit={vi.fn()} loading={true} />);
    expect(screen.getByTestId('submit-btn')).toHaveTextContent('Analyzing…');
    expect(screen.getByTestId('submit-btn')).toBeDisabled();
  });

  it('shows API error when error prop is set', () => {
    render(<TransactionForm onSubmit={vi.fn()} error="unknown customer" />);
    expect(screen.getByRole('alert')).toHaveTextContent('unknown customer');
  });

  it('resets receiver and amount after successful submission', async () => {
    render(<TransactionForm onSubmit={vi.fn()} />);
    await fillAndSubmit({ receiver: 'merchant_xyz', amount: '300' });
    expect(screen.getByRole('textbox',    { name: /receiver/i })).toHaveValue('');
    expect(screen.getByRole('spinbutton', { name: /amount/i })).toHaveValue(null);
  });
});
