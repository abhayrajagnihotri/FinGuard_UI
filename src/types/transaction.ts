export type RiskLevel = 'low' | 'medium' | 'high';

export interface Transaction {
  id: string;
  amount: number;             // in major currency units (dollars/euros)
  currency: string;
  sender: string;             // customer_id from the API
  receiver: string;           // merchant_id from the API
  type: string;               // payment_method from the API
  timestamp: string;          // ISO string
  riskScore: number;          // 0–100
  riskLevel: RiskLevel;
  status: 'approved' | 'flagged' | 'blocked';
  countryCode: string;        // ISO 2-char country code
  triggeredRules: string[];   // raw rule IDs from the API
  description?: string;       // triggered_rule_ids joined, if any
}

export interface TransactionFormData {
  amount: string;
  currency: string;
  sender: string;        // maps to customer_id — must match a user in DB
  receiver: string;      // maps to merchant_id
  type: string;          // maps to payment_method
  country_code: string;  // 2-char ISO country code
  description: string;
}

/** Shape of a transaction as returned by the Go API. */
export interface ApiTransaction {
  id: string;
  customer_id: string;
  amount_minor: number;
  currency: string;
  merchant_id: string;
  country_code: string;
  payment_method: string;
  risk_score: number;
  risk_decision: 'approved' | 'review' | 'blocked' | 'pending';
  triggered_rule_ids: string[];
  assessed_at: string;
  created_at: string;
}
