import type { ApiTransaction } from '../types/transaction';

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8080';

// ── Request payload for POST /api/v1/transactions ────────────────────────────
export interface CreateTxPayload {
  customer_id: string;
  merchant_id: string;
  amount_minor: number;
  currency: string;
  country_code: string;
  payment_method: string;
}

// ── POST /api/v1/transactions ─────────────────────────────────────────────────
export async function createTransaction(
  payload: CreateTxPayload,
): Promise<ApiTransaction> {
  const res = await fetch(`${BASE}/api/v1/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }

  const json = (await res.json()) as { data: ApiTransaction };
  return json.data;
}

// ── GET /api/v1/transactions/:id ──────────────────────────────────────────────
export async function fetchTransactionByID(id: string): Promise<ApiTransaction> {
  const res = await fetch(`${BASE}/api/v1/transactions/${encodeURIComponent(id)}`);

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }

  const json = (await res.json()) as { data: ApiTransaction };
  return json.data;
}

// ── GET /api/v1/transactions ──────────────────────────────────────────────────
export async function fetchTransactions(limit = 50): Promise<ApiTransaction[]> {
  const res = await fetch(`${BASE}/api/v1/transactions?limit=${limit}`);

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }

  const json = (await res.json()) as { data: ApiTransaction[] };
  // API returns null instead of [] when table is empty
  return json.data ?? [];
}
