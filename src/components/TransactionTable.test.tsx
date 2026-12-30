import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TransactionTable from './TransactionTable';
import type { Transaction } from '../types/transaction';

const TX: Transaction[] = [
  {
    id: 'TXN-001', amount: 250, currency: 'USD', sender: 'Alice', receiver: 'Bob',
    type: 'domestic', timestamp: '2025-01-01T00:00:00Z',
    riskScore: 12, riskLevel: 'low', status: 'approved',
    countryCode: 'US', triggeredRules: [],
  },
  {
    id: 'TXN-002', amount: 5000, currency: 'USD', sender: 'Corp', receiver: 'Offshore',
    type: 'international', timestamp: '2025-01-02T00:00:00Z',
    riskScore: 75, riskLevel: 'high', status: 'blocked',
    countryCode: 'US', triggeredRules: ['HIGH_AMOUNT'],
  },
];

describe('TransactionTable', () => {
  it('renders empty state when no transactions', () => {
    render(<TransactionTable transactions={[]} onSelect={vi.fn()} />);
    expect(screen.getByTestId('empty-table')).toBeInTheDocument();
  });

  it('renders a row for each transaction', () => {
    render(<TransactionTable transactions={TX} onSelect={vi.fn()} />);
    expect(screen.getByTestId('row-TXN-001')).toBeInTheDocument();
    expect(screen.getByTestId('row-TXN-002')).toBeInTheDocument();
  });

  it('displays sender and receiver names', () => {
    render(<TransactionTable transactions={TX} onSelect={vi.fn()} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('displays transaction IDs', () => {
    render(<TransactionTable transactions={TX} onSelect={vi.fn()} />);
    expect(screen.getByText('TXN-001')).toBeInTheDocument();
    expect(screen.getByText('TXN-002')).toBeInTheDocument();
  });

  it('calls onSelect when row is clicked', () => {
    const onSelect = vi.fn();
    render(<TransactionTable transactions={TX} onSelect={onSelect} />);
    fireEvent.click(screen.getByTestId('row-TXN-001'));
    expect(onSelect).toHaveBeenCalledWith(TX[0]);
  });

  it('calls onSelect when View button is clicked', () => {
    const onSelect = vi.fn();
    render(<TransactionTable transactions={TX} onSelect={onSelect} />);
    fireEvent.click(screen.getByTestId('view-btn-TXN-002'));
    expect(onSelect).toHaveBeenCalledWith(TX[1]);
  });

  it('highlights the selected row', () => {
    render(<TransactionTable transactions={TX} selectedId="TXN-001" onSelect={vi.fn()} />);
    const row = screen.getByTestId('row-TXN-001');
    // selected class is applied; CSS handles the colour via .tx-row.selected
    expect(row).toHaveClass('selected');
  });

  it('shows risk badges for each row', () => {
    render(<TransactionTable transactions={TX} onSelect={vi.fn()} />);
    const badges = screen.getAllByTestId('risk-badge');
    expect(badges).toHaveLength(TX.length);
  });
});
