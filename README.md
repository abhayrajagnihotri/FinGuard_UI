# FinGuard UI

React + TypeScript frontend for the FinGuard fraud detection system. Submits transactions to the Go REST API, displays real-time risk scores, and shows transaction history.

## Prerequisites

- Node.js 18+
- The Go backend running on `http://localhost:8080` (see [backend setup](#backend))

## Setup

```bash
# Install dependencies
npm install

# Create the environment file
echo "VITE_API_URL=http://localhost:8080" > .env.local
```

## Running commands

```bash
# Start the dev server (hot reload on http://localhost:5173)
npm run dev

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Type-check without emitting
npx tsc --noEmit

# Lint
npm run lint

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

## Backend

The UI talks to the Go API at `/api/v1/transactions`. To start the backend:

```bash
# From the finguard/ directory

# Start PostgreSQL (requires Docker)
docker compose up -d

# Run database migrations
psql "$DATABASE_URL" -f migrations/001_create_transactions.sql
psql "$DATABASE_URL" -f migrations/002_add_risk_assessment.sql
psql "$DATABASE_URL" -f migrations/003_create_users.sql

# Start the API server (listens on :8080)
go run ./cmd/api/main.go
```

## Project structure

```
src/
├── api/
│   └── transactions.ts       # fetch wrappers for the Go API
├── components/
│   ├── TransactionForm.tsx   # submit new transaction
│   ├── TransactionTable.tsx  # history list
│   ├── TransactionDetails.tsx
│   ├── RiskBadge.tsx
│   ├── RiskChart.tsx
│   └── RiskScoreDisplay.tsx
├── types/
│   └── transaction.ts        # shared types + ApiTransaction shape
├── utils/
│   ├── riskUtils.ts          # getRiskLevel, mapApiTx
│   └── mockData.ts
├── App.tsx
└── main.tsx
```

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080` | Base URL of the Go REST API |

---

### Oxlint configuration

To enable type-aware lint rules in production, install `tsrs` and update `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": { "typeAware": true },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list.



## Collaboration

This project is developed with collaborative contributions
to improve code quality, maintainability, and development practices.