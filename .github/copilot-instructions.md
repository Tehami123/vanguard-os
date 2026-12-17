# Vanguard Treasury & Spend OS - Engineering Rules

- Store and compute ALL currency amounts as `bigint` minor units (e.g., `$12.50` = `1250n`). NEVER use JS `number` or SQL `float`/`real`/`decimal` for money.
- Every financial posting MUST insert balanced double-entry `journal_lines` (`SUM(debitMinor) === SUM(creditMinor)`) inside a single `db.transaction()`.
- Every mutating financial action MUST enforce a unique `idempotencyKey` per `organizationId`.
- Every financial or policy mutation MUST append an immutable SHA-256 hash-chained row to `audit_logs` (`prevHash` -> `currentHash`).
- Scope every query by `organizationId` and enforce RBAC roles (`OWNER`, `FINANCE_APPROVER`, `AUDITOR`, `EMPLOYEE`).
- Use `tabular-nums` for all currency, timestamps, hashes, and ledger figures.
