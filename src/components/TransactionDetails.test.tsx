import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TransactionDetails from './TransactionDetails';
import type { Transaction } from '../types/transaction';

const TX: Transaction = {
  id: 'TXN-042',
  amount: 7500,
  currency: 'USD',
  sender: 'Jane Doe',
  receiver: 'Global Corp',
  type: 'wire',
  timestamp: '2025-06-15T10:30:00Z',
  riskScore: 78,
  riskLevel: 'high',
  status: 'blocked',
  countryCode: 'US',
  triggeredRules: ['HIGH_AMOUNT'],
  description: 'Suspicious wire transfer',
};

describe('TransactionDetails', () => {
  it('shows placeholder when no transaction is selected', () => {
    render(<TransactionDetails transaction={null} onClose={vi.fn()} />);
    expect(screen.getByTestId('details-empty')).toBeInTheDocument();
    expect(screen.getByText('Nothing selected')).toBeInTheDocument();
  });

  it('renders transaction ID as heading', () => {
    render(<TransactionDetails transaction={TX} onClose={vi.fn()} />);
    expect(screen.getByText('TXN-042')).toBeInTheDocument();
  });

  it('renders sender and receiver', () => {
    render(<TransactionDetails transaction={TX} onClose={vi.fn()} />);
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('Global Corp')).toBeInTheDocument();
  });

  it('renders amount and currency', () => {
    render(<TransactionDetails transaction={TX} onClose={vi.fn()} />);
    expect(screen.getByText(/7,500/)).toBeInTheDocument();
    expect(screen.getByText(/USD/)).toBeInTheDocument();
  });

  it('renders description when present', () => {
    render(<TransactionDetails transaction={TX} onClose={vi.fn()} />);
    expect(screen.getByText('Suspicious wire transfer')).toBeInTheDocument();
  });

  it('renders RiskScoreDisplay with the score', () => {
    render(<TransactionDetails transaction={TX} onClose={vi.fn()} />);
    expect(screen.getByTestId('risk-score-display')).toHaveTextContent('78');
  });

  it('renders RiskBadge', () => {
    render(<TransactionDetails transaction={TX} onClose={vi.fn()} />);
    expect(screen.getByTestId('risk-badge')).toHaveTextContent('High');
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<TransactionDetails transaction={TX} onClose={onClose} />);
    fireEvent.click(screen.getByTestId('close-details'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows Blocked status chip', () => {
    render(<TransactionDetails transaction={TX} onClose={vi.fn()} />);
    // Status chip renders the text "Blocked"
    expect(screen.getByText('Blocked')).toBeInTheDocument();
  });
});
