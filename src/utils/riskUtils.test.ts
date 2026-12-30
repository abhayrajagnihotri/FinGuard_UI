import { describe, it, expect } from 'vitest';
import { getRiskLevel, getRiskColor, getRiskBg, mapApiTx } from './riskUtils';
import type { ApiTransaction } from '../types/transaction';

describe('getRiskLevel', () => {
  it('returns low for scores 0–39', () => {
    expect(getRiskLevel(0)).toBe('low');
    expect(getRiskLevel(20)).toBe('low');
    expect(getRiskLevel(39)).toBe('low');
  });
  it('returns medium for scores 40–69', () => {
    expect(getRiskLevel(40)).toBe('medium');
    expect(getRiskLevel(55)).toBe('medium');
    expect(getRiskLevel(69)).toBe('medium');
  });
  it('returns high for scores 70–100', () => {
    expect(getRiskLevel(70)).toBe('high');
    expect(getRiskLevel(85)).toBe('high');
    expect(getRiskLevel(100)).toBe('high');
  });
});

describe('getRiskColor', () => {
  it('returns correct hex colors', () => {
    expect(getRiskColor('low')).toBe('#22c55e');
    expect(getRiskColor('medium')).toBe('#f59e0b');
    expect(getRiskColor('high')).toBe('#ef4444');
  });
});

describe('getRiskBg', () => {
  it('returns correct background colors', () => {
    expect(getRiskBg('low')).toBe('#f0fdf4');
    expect(getRiskBg('medium')).toBe('#fffbeb');
    expect(getRiskBg('high')).toBe('#fef2f2');
  });
});

describe('mapApiTx', () => {
  const base: ApiTransaction = {
    id: 'uuid-1',
    customer_id: 'alice_johnson',
    merchant_id: 'merch_abc',
    amount_minor: 50000,
    currency: 'USD',
    country_code: 'US',
    payment_method: 'domestic',
    risk_score: 10,
    risk_decision: 'approved',
    triggered_rule_ids: [],
    assessed_at: '2025-01-15T09:00:00Z',
    created_at: '2025-01-15T09:00:00Z',
  };

  it('converts amount_minor to major units', () => {
    expect(mapApiTx(base).amount).toBe(500);
  });

  it('maps risk_decision "review" to status "flagged"', () => {
    expect(mapApiTx({ ...base, risk_decision: 'review' }).status).toBe('flagged');
  });

  it('maps risk_decision "blocked" to status "blocked"', () => {
    expect(mapApiTx({ ...base, risk_decision: 'blocked' }).status).toBe('blocked');
  });

  it('maps risk_decision "approved" to status "approved"', () => {
    expect(mapApiTx({ ...base, risk_decision: 'approved' }).status).toBe('approved');
  });

  it('derives riskLevel from risk_score', () => {
    expect(mapApiTx({ ...base, risk_score: 75 }).riskLevel).toBe('high');
    expect(mapApiTx({ ...base, risk_score: 45 }).riskLevel).toBe('medium');
    expect(mapApiTx({ ...base, risk_score: 20 }).riskLevel).toBe('low');
  });

  it('joins triggered_rule_ids into description', () => {
    const tx = mapApiTx({ ...base, triggered_rule_ids: ['HIGH_AMOUNT', 'HIGH_VELOCITY'] });
    expect(tx.description).toBe('HIGH_AMOUNT, HIGH_VELOCITY');
  });

  it('sets description to undefined when no rules triggered', () => {
    expect(mapApiTx(base).description).toBeUndefined();
  });
});
