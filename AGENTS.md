# Vanguard Treasury & Spend OS - Engineering Rules

- Store and compute ALL currency amounts as `bigint` minor units (e.g., `$12.50` = `1250n`). NEVER use JS `number` or SQL `float`/`real`/`decimal` for money.
- Every financial posting MUST insert balanced double-entry `journal_lines` (`SUM(debitMinor) === SUM(creditMinor)`) inside a single `db.transaction()`.
- Every mutating financial action MUST enforce a unique `idempotencyKey` per `organizationId`.
- Every financial or policy mutation MUST append an immutable SHA-256 hash-chained row to `audit_logs` (`prevHash` -> `currentHash`).
- Scope every query by `organizationId` and enforce RBAC roles (`OWNER`, `FINANCE_APPROVER`, `AUDITOR`, `EMPLOYEE`).
- Use `tabular-nums` for all currency, timestamps, hashes, and ledger figures.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
