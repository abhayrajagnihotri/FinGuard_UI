import { useRef } from 'react';
import type { Transaction } from '../types/transaction';
import RiskBadge from './RiskBadge';

interface Props {
  transactions: Transaction[];
  selectedId?: string;
  onSelect: (tx: Transaction) => void;
  newId?: string;
}

export default function TransactionTable({ transactions, selectedId, onSelect, newId }: Props) {
  const prevLen = useRef(transactions.length);
  const isNew = transactions.length > prevLen.current;
  if (isNew) prevLen.current = transactions.length;

  if (transactions.length === 0) {
    return (
      <div data-testid="empty-table" className="empty-table">
        No transactions yet.
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table data-testid="transaction-table" className="tx-table">
        <thead>
          <tr>
            {['ID', 'Sender', 'Receiver', 'Amount', 'Type', 'Risk', 'Status', ''].map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, idx) => {
            const isSelected = tx.id === selectedId;
            const isLatest   = idx === 0 && tx.id === newId;
            return (
              <tr
                key={tx.id}
                data-testid={`row-${tx.id}`}
                className={`tx-row${isSelected ? ' selected' : ''}${isLatest ? ' tx-row-new' : ''}`}
                onClick={() => onSelect(tx)}
              >
                <td><span className="tx-id">{tx.id}</span></td>
                <td>{tx.sender}</td>
                <td>{tx.receiver}</td>
                <td className="tx-amount">{tx.amount.toLocaleString()} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>{tx.currency}</span></td>
                <td style={{ textTransform: 'capitalize', color: 'var(--muted)' }}>{tx.type}</td>
                <td><RiskBadge level={tx.riskLevel} score={tx.riskScore} /></td>
                <td>
                  <span className={`status-chip ${tx.status}`}>{tx.status}</span>
                </td>
                <td>
                  <button
                    className="view-btn"
                    data-testid={`view-btn-${tx.id}`}
                    onClick={(e) => { e.stopPropagation(); onSelect(tx); }}
                  >
                    View →
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
