import { describe, expect, it } from "vitest";
import { formatMinor } from "./format";
import { calculateAuditHash, computeAuditHash, GENESIS_HASH, UnbalancedLedgerError, postJournalEntry } from "./ledger";

describe("finance ledger", () => {
  it("rejects unbalanced debits and credits", async () => {
    await expect(postJournalEntry({
      organizationId: "10000000-0000-4000-8000-000000000001",
      actorId: "20000000-0000-4000-8000-000000000001",
      actorRole: "OWNER",
      reference: "TEST-1",
      description: "Unbalanced test",
      idempotencyKey: "test-unbalanced",
      lines: [
        { accountId: "40000000-0000-4000-8000-000000000001", debitMinor: 1000n, creditMinor: 0n, currency: "USD" },
        { accountId: "40000000-0000-4000-8000-000000000002", debitMinor: 0n, creditMinor: 999n, currency: "USD" },
      ],
    })).rejects.toBeInstanceOf(UnbalancedLedgerError);
  });

  it("formats BigInt amounts without floating-point drift", () => {
    expect(formatMinor(1250n, "USD")).toBe("$12.50");
    expect(formatMinor(1n, "USD")).toBe("$0.01");
    expect(formatMinor(-100001n, "GBP")).toBe("-GBP 1000.01");
  });

  it("detects a tampered audit payload", () => {
    const payload = {
      organizationId: "org-1",
      sequence: 1,
      actorId: "actor-1",
      action: "TEST",
      entityType: "invoice",
      entityId: "entity-1",
      diffJson: { amountMinor: "1250" },
    };
    const validHash = computeAuditHash(GENESIS_HASH, payload);
    const tamperedHash = calculateAuditHash(GENESIS_HASH, { ...payload, diffJson: { amountMinor: "1251" } });
    expect(validHash).toHaveLength(64);
    expect(tamperedHash).not.toBe(validHash);
  });

  it("hashes equivalent JSONB payloads consistently despite key ordering", () => {
    const first = {
      organizationId: "org-1",
      sequence: 1,
      actorId: "actor-1",
      action: "TEST",
      entityType: "invoice",
      entityId: "entity-1",
      diffJson: { amountMinor: "1250", details: { vendor: "Acme", invoice: "INV-1" } },
    };
    const reordered = {
      organizationId: "org-1",
      sequence: 1,
      actorId: "actor-1",
      action: "TEST",
      entityType: "invoice",
      entityId: "entity-1",
      diffJson: { details: { invoice: "INV-1", vendor: "Acme" }, amountMinor: "1250" },
    };

    expect(calculateAuditHash(GENESIS_HASH, first)).toBe(calculateAuditHash(GENESIS_HASH, reordered));
  });
});
