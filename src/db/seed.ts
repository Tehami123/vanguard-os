import { eq } from "drizzle-orm";
import { closeDb, db } from "./index";
import { calculateAuditHash } from "../server/finance/ledger";
import {
  accounts,
  auditLogs,
  contracts,
  invoiceLineItems,
  invoices,
  journalEntries,
  journalLines,
  members,
  organizations,
  purchaseOrders,
  spendPolicies,
  vendors,
} from "./schema";

const ORG_ID = "10000000-0000-4000-8000-000000000001";
const OWNER_ID = "20000000-0000-4000-8000-000000000001";
const APPROVER_ID = "20000000-0000-4000-8000-000000000002";
const AUDITOR_ID = "20000000-0000-4000-8000-000000000003";
const EMPLOYEE_ID = "20000000-0000-4000-8000-000000000004";

function uuid(prefix: number, index: number): string {
  return `${prefix.toString().padStart(8, "0")}-0000-4000-8000-${index.toString().padStart(12, "0")}`;
}

async function seed(): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.delete(journalEntries).where(eq(journalEntries.organizationId, ORG_ID));
    await tx.delete(organizations).where(eq(organizations.id, ORG_ID));

    await tx.insert(organizations).values({
      id: ORG_ID,
      name: "Acme Global Logistics",
      slug: "acme-global-logistics",
      baseCurrency: "USD",
    });

    await tx.insert(members).values([
      { id: uuid(300, 1), organizationId: ORG_ID, userId: OWNER_ID, email: "cfo@acme.example", name: "Morgan Chen, CFO", role: "OWNER" },
      { id: uuid(300, 2), organizationId: ORG_ID, userId: APPROVER_ID, email: "finance.approver@acme.example", name: "Priya Shah", role: "FINANCE_APPROVER" },
      { id: uuid(300, 3), organizationId: ORG_ID, userId: AUDITOR_ID, email: "auditor@acme.example", name: "Alex Rivera", role: "AUDITOR" },
      { id: uuid(300, 4), organizationId: ORG_ID, userId: EMPLOYEE_ID, email: "employee@acme.example", name: "Sam Okafor", role: "EMPLOYEE" },
    ]);

    await tx.insert(accounts).values([
      { id: uuid(400, 1), organizationId: ORG_ID, code: "1000", name: "Cash - USD", type: "ASSET", currency: "USD" },
      { id: uuid(400, 2), organizationId: ORG_ID, code: "1100", name: "Accounts Receivable - USD", type: "ASSET", currency: "USD" },
      { id: uuid(400, 3), organizationId: ORG_ID, code: "2000", name: "Accounts Payable - USD", type: "LIABILITY", currency: "USD" },
      { id: uuid(400, 4), organizationId: ORG_ID, code: "5000", name: "Freight Expense - USD", type: "EXPENSE", currency: "USD" },
      { id: uuid(400, 5), organizationId: ORG_ID, code: "1001", name: "Cash - EUR", type: "ASSET", currency: "EUR" },
      { id: uuid(400, 6), organizationId: ORG_ID, code: "1002", name: "Cash - GBP", type: "ASSET", currency: "GBP" },
      { id: uuid(400, 7), organizationId: ORG_ID, code: "1003", name: "Cash - PKR", type: "ASSET", currency: "PKR" },
      { id: uuid(400, 8), organizationId: ORG_ID, code: "5100", name: "Contractor Expense", type: "EXPENSE", currency: "USD" },
      { id: uuid(400, 9), organizationId: ORG_ID, code: "3000", name: "Retained Earnings", type: "EQUITY", currency: "USD" },
    ]);

    const vendorNames = [
      ["Atlas Maritime", "PKR"],
      ["Blue Harbor Freight", "USD"],
      ["Continental Cargo", "EUR"],
      ["Pacific Rail Systems", "USD"],
      ["Summit Customs Brokerage", "GBP"],
    ] as const;

    const vendorRows = vendorNames.map(([name, currency], index) => ({
      id: uuid(500, index + 1),
      organizationId: ORG_ID,
      name,
      taxId: `TAX-${String(index + 1).padStart(4, "0")}`,
      defaultCurrency: currency,
      paymentTermsDays: [30, 45, 30, 15, 60][index],
    }));
    await tx.insert(vendors).values(vendorRows);

    const contractRows = vendorRows.map((vendor, index) => ({
      id: uuid(600, index + 1),
      organizationId: ORG_ID,
      vendorId: vendor.id,
      title: `${vendor.name} Master Services Agreement`,
      rateCapMinor: BigInt([125000, 98000, 87500, 72000, 65000][index]),
      currency: vendor.defaultCurrency,
      effectiveFrom: new Date("2025-01-01T00:00:00.000Z"),
      effectiveTo: index === 4 ? new Date("2026-12-31T00:00:00.000Z") : null,
      termsText: "Net payment terms apply. Rates are capped by the active contract.",
    }));
    await tx.insert(contracts).values(contractRows);

    const poRows = vendorRows.map((vendor, index) => ({
      id: uuid(700, index + 1),
      organizationId: ORG_ID,
      vendorId: vendor.id,
      contractId: contractRows[index].id,
      poNumber: `PO-2026-${String(index + 1).padStart(4, "0")}`,
      totalApprovedMinor: BigInt([250000, 196000, 175000, 144000, 130000][index]),
      currency: vendor.defaultCurrency,
      status: "APPROVED",
    }));
    await tx.insert(purchaseOrders).values(poRows);

    await tx.insert(spendPolicies).values([
      { organizationId: ORG_ID, name: "Standard Freight Approval", department: "Logistics", thresholdMinor: 100000n, requiredApprovers: 1, ruleJson: { maxVariancePercent: 10 } },
      { organizationId: ORG_ID, name: "Executive Freight Approval", department: "Executive", thresholdMinor: 250000n, requiredApprovers: 2, ruleJson: { contractRequired: true } },
    ]);

    for (let index = 0; index < 20; index += 1) {
      const vendorIndex = index % 5;
      const po = poRows[vendorIndex];
      const duplicateNumber = index === 12 ? "INV-ACME-0007" : `INV-ACME-${String(index + 1).padStart(4, "0")}`;
      const clean = 85000n + BigInt(index * 1700);
      const overcharged = contractRows[vendorIndex].rateCapMinor + 12500n;
      const mismatched = po.totalApprovedMinor + 9000n;
      const totalMinor = index === 7 || index === 15 ? overcharged : index === 5 || index === 16 ? mismatched : clean;
      const status = index === 7 || index === 15 ? "FLAGGED" : index === 5 || index === 16 ? "DISPUTED" : index % 4 === 0 ? "APPROVED" : "PENDING_REVIEW";
      const invoiceId = uuid(800, index + 1);
      await tx.insert(invoices).values({
        id: invoiceId,
        organizationId: ORG_ID,
        vendorId: po.vendorId,
        purchaseOrderId: po.id,
        invoiceNumber: duplicateNumber,
        totalMinor,
        currency: po.currency,
        idempotencyKey: `invoice-seed-${index + 1}`,
        status,
        dueDate: new Date("2026-12-31T00:00:00.000Z"),
      });
      await tx.insert(invoiceLineItems).values({
        invoiceId,
        description: `Freight and logistics service ${index + 1}`,
        quantity: index === 5 || index === 16 ? 2 : 1,
        unitPriceMinor: index === 7 || index === 15 ? overcharged : totalMinor,
        totalMinor,
        varianceMinor: index === 7 || index === 15 || index === 5 || index === 16 ? 12500n : 0n,
        violationReason: index === 7 || index === 15 ? "CONTRACT_RATE_VIOLATION" : index === 5 || index === 16 ? "PO_QUANTITY_MISMATCH" : null,
      });
    }

    let prevHash = "0".repeat(64);
    for (let index = 0; index < 6; index += 1) {
      const entryId = uuid(900, index + 1);
      const amount = BigInt(50000 + index * 12500);
      await tx.insert(journalEntries).values({
        id: entryId,
        organizationId: ORG_ID,
        reference: `HIST-${String(index + 1).padStart(4, "0")}`,
        description: `Historical freight posting ${index + 1}`,
        idempotencyKey: `historical-journal-${index + 1}`,
        status: "POSTED",
      });
      await tx.insert(journalLines).values([
        { journalEntryId: entryId, accountId: uuid(400, 4), debitMinor: amount, creditMinor: 0n, currency: "USD", memo: "Freight expense" },
        { journalEntryId: entryId, accountId: uuid(400, 3), debitMinor: 0n, creditMinor: amount, currency: "USD", memo: "Accounts payable" },
      ]);

      const diffJson = { reference: `HIST-${String(index + 1).padStart(4, "0")}`, debitMinor: amount.toString(), creditMinor: amount.toString() };
      const payload = {
        organizationId: ORG_ID,
        sequence: index + 1,
        actorId: OWNER_ID,
        action: "POST_JOURNAL_ENTRY",
        entityType: "journal_entry",
        entityId: entryId,
        diffJson,
      };
      const currentHash = calculateAuditHash(prevHash, payload);
      await tx.insert(auditLogs).values({
        organizationId: ORG_ID,
        sequence: index + 1,
        prevHash,
        currentHash,
        actorId: OWNER_ID,
        action: "POST_JOURNAL_ENTRY",
        entityType: "journal_entry",
        entityId: entryId,
        diffJson,
      });
      prevHash = currentHash;
    }
  });
  console.log("Seeded Acme Global Logistics");
}

async function main(): Promise<void> {
  try {
    await seed();
  } catch (error: unknown) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await closeDb();
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
