import type { ApiTransaction, RiskLevel, Transaction } from '../types/transaction';

/** Derive a risk level from a 0–100 score. */
export function getRiskLevel(score: number): RiskLevel {
  if (score >= 70) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

/** Map Go API risk_decision → React Transaction status. */
function decisionToStatus(decision: ApiTransaction['risk_decision']): Transaction['status'] {
  if (decision === 'blocked') return 'blocked';
  if (decision === 'review')  return 'flagged';
  return 'approved';
}

/**
 * Convert an ApiTransaction (snake_case, amount in minor units) to the
 * React Transaction type (camelCase, amount in major units).
 */
export function mapApiTx(api: ApiTransaction): Transaction {
  return {
    id:             api.id,
    amount:         api.amount_minor / 100,
    currency:       api.currency,
    sender:         api.customer_id,
    receiver:       api.merchant_id,
    type:           api.payment_method,
    timestamp:      api.created_at,
    riskScore:      api.risk_score,
    riskLevel:      getRiskLevel(api.risk_score),
    status:         decisionToStatus(api.risk_decision),
    countryCode:    api.country_code,
    triggeredRules: api.triggered_rule_ids ?? [],
    description:    api.triggered_rule_ids?.length > 0
                      ? api.triggered_rule_ids.join(', ')
                      : undefined,
  };
}

export function getRiskColor(level: RiskLevel): string {
  switch (level) {
    case 'high':   return '#ef4444';
    case 'medium': return '#f59e0b';
    case 'low':    return '#22c55e';
  }
}

export function getRiskBg(level: RiskLevel): string {
  switch (level) {
    case 'high':   return '#fef2f2';
    case 'medium': return '#fffbeb';
    case 'low':    return '#f0fdf4';
  }
}
