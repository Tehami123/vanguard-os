import { createHash } from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  auditLogs,
  contracts,
  invoiceLineItems,
  invoices,
  journalEntries,
  journalLines,
  purchaseOrders,
} from "@/db/schema";
import type { Currency } from "./format";

export class UnbalancedLedgerError extends Error {
  constructor() {
    super("Journal entry is unbalanced: total debits must equal total credits");
    this.name = "UnbalancedLedgerError";
  }
}

export type MemberRole = "OWNER" | "FINANCE_APPROVER" | "AUDITOR" | "EMPLOYEE";

export interface JournalLineInput {
  accountId: string;
  debitMinor: bigint;
  creditMinor: bigint;
  currency: Currency;
  memo?: string;
}

export interface PostJournalEntryInput {
  organizationId: string;
  actorId: string;
  actorRole?: MemberRole;
  reference: string;
  description: string;
  idempotencyKey: string;
  lines: JournalLineInput[];
}

export type AuditPayload = {
  organizationId: string;
  sequence: number;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  diffJson: unknown;
};

export type FinanceTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export const GENESIS_HASH = "0".repeat(64);

function canonicalizeAuditValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalizeAuditValue);
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (value !== null && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const canonical: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) {
      canonical[key] = canonicalizeAuditValue(source[key]);
    }
    return canonical;
  }
  return value;
}

export function serializeAuditPayload(payload: AuditPayload): string {
  return JSON.stringify({
    organizationId: payload.organizationId,
    sequence: payload.sequence,
    actorId: payload.actorId,
    action: payload.action,
    entityType: payload.entityType,
    entityId: payload.entityId,
    diffJson: canonicalizeAuditValue(payload.diffJson),
  });
}

export function calculateAuditHash(prevHash: string, payload: AuditPayload): string;
export function calculateAuditHash(prevHash: string, payload: string): string;
export function calculateAuditHash(prevHash: string, payload: AuditPayload | string): string {
  const serialized = typeof payload === "string" ? payload : serializeAuditPayload(payload);
  return createHash("sha256").update(`${prevHash}:${serialized}`).digest("hex");
}

export function computeAuditHash(prevHash: string, payload: AuditPayload): string {
  return calculateAuditHash(prevHash, payload);
}

export async function appendAuditLog(
  tx: FinanceTransaction,
  payload: Omit<AuditPayload, "sequence">,
) {
  await tx.execute(sql`select pg_advisory_xact_lock(0, hashtext(${payload.organizationId}))`);
  const [previous] = await tx
    .select()
    .from(auditLogs)
    .where(eq(auditLogs.organizationId, payload.organizationId))
    .orderBy(desc(auditLogs.sequence))
    .limit(1);

  const sequence = previous ? previous.sequence + 1 : 1;
  const prevHash = previous?.currentHash ?? GENESIS_HASH;
  const sequencedPayload: AuditPayload = {
    organizationId: payload.organizationId,
    sequence,
    actorId: payload.actorId,
    action: payload.action,
    entityType: payload.entityType,
    entityId: payload.entityId,
    diffJson: payload.diffJson,
  };
  const currentHash = calculateAuditHash(prevHash, sequencedPayload);

  const [row] = await tx
    .insert(auditLogs)
    .values({
      ...sequencedPayload,
      prevHash,
      currentHash,
    })
    .returning();

  return row;
}

export async function postJournalEntry(
  input: PostJournalEntryInput,
  transaction?: FinanceTransaction,
) {
  if (input.actorRole && input.actorRole !== "OWNER" && input.actorRole !== "FINANCE_APPROVER") {
    throw new Error("Only OWNER or FINANCE_APPROVER members may post journal entries");
  }

  let debitTotal = 0n;
  let creditTotal = 0n;
  for (const line of input.lines) {
    if (line.debitMinor < 0n || line.creditMinor < 0n) {
      throw new Error("Debit and credit amounts must be non-negative");
    }
    if (line.debitMinor !== 0n && line.creditMinor !== 0n) {
      throw new Error("A journal line cannot contain both debit and credit amounts");
    }
    debitTotal += line.debitMinor;
    creditTotal += line.creditMinor;
  }
  if (debitTotal !== creditTotal) {
    throw new UnbalancedLedgerError();
  }
  if (input.lines.length === 0) {
    throw new UnbalancedLedgerError();
  }

  const postWithTransaction = async (tx: FinanceTransaction) => {
    const [existing] = await tx
      .select()
      .from(journalEntries)
      .where(and(
        eq(journalEntries.organizationId, input.organizationId),
        eq(journalEntries.idempotencyKey, input.idempotencyKey),
      ));

    if (existing) {
      const lines = await tx
        .select()
        .from(journalLines)
        .where(eq(journalLines.journalEntryId, existing.id));
      return { entry: existing, lines };
    }

    const [entry] = await tx
      .insert(journalEntries)
      .values({
        organizationId: input.organizationId,
        reference: input.reference,
        description: input.description,
        idempotencyKey: input.idempotencyKey,
        status: "POSTED",
      })
      .returning();

    const lines = await tx
      .insert(journalLines)
      .values(input.lines.map((line) => ({
        journalEntryId: entry.id,
        accountId: line.accountId,
        debitMinor: line.debitMinor,
        creditMinor: line.creditMinor,
        currency: line.currency,
        memo: line.memo,
      })))
      .returning();

    const diffJson = {
      reference: input.reference,
      description: input.description,
      idempotencyKey: input.idempotencyKey,
      debitMinor: debitTotal.toString(),
      creditMinor: creditTotal.toString(),
    };
    await appendAuditLog(tx, {
      organizationId: input.organizationId,
      actorId: input.actorId,
      action: "POST_JOURNAL_ENTRY",
      entityType: "journal_entry",
      entityId: entry.id,
      diffJson,
    });

    return { entry, lines };
  };

  return transaction
    ? postWithTransaction(transaction)
    : db.transaction(postWithTransaction);
}

export async function verifyAuditChain(organizationId: string): Promise<{
  valid: boolean;
  checkedCount: number;
  brokenAtSequence?: number;
}> {
  const rows = await db
    .select()
    .from(auditLogs)
    .where(eq(auditLogs.organizationId, organizationId))
    .orderBy(auditLogs.sequence);

  let prevHash = GENESIS_HASH;
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const payload: AuditPayload = {
      organizationId: row.organizationId,
      sequence: row.sequence,
      actorId: row.actorId,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      diffJson: row.diffJson,
    };
    if (row.prevHash !== prevHash || row.currentHash !== calculateAuditHash(prevHash, payload)) {
      return { valid: false, checkedCount: index + 1, brokenAtSequence: row.sequence };
    }
    prevHash = row.currentHash;
  }
  return { valid: true, checkedCount: rows.length };
}

export type ReconciliationFlag =
  | "CONTRACT_RATE_VIOLATION"
  | "PO_QUANTITY_MISMATCH"
  | "DUPLICATE_INVOICE"
  | "EXPIRED_CONTRACT";

export async function evaluateInvoiceReconciliation(
  invoiceId: string,
  organizationId: string,
): Promise<{ flags: ReconciliationFlag[] }> {
  const [invoice] = await db
    .select()
    .from(invoices)
    .where(and(eq(invoices.id, invoiceId), eq(invoices.organizationId, organizationId)));

  if (!invoice) {
    throw new Error("Invoice not found");
  }

  const flags = new Set<ReconciliationFlag>();
  const [po] = invoice.purchaseOrderId
    ? await db.select().from(purchaseOrders).where(and(
        eq(purchaseOrders.id, invoice.purchaseOrderId),
        eq(purchaseOrders.organizationId, organizationId),
      ))
    : [];
  const contract = po?.contractId
    ? (await db.select().from(contracts).where(and(
        eq(contracts.id, po.contractId),
        eq(contracts.organizationId, organizationId),
      )))[0]
    : undefined;

  const lines = await db
    .select()
    .from(invoiceLineItems)
    .where(eq(invoiceLineItems.invoiceId, invoiceId));

  if (contract) {
    const now = new Date();
    if (contract.effectiveTo && contract.effectiveTo < now) {
      flags.add("EXPIRED_CONTRACT");
    }
    if (contract.effectiveFrom > now) {
      flags.add("EXPIRED_CONTRACT");
    }
    for (const line of lines) {
      if (line.unitPriceMinor > contract.rateCapMinor) {
        flags.add("CONTRACT_RATE_VIOLATION");
      }
    }
  }

  if (po && invoice.totalMinor !== po.totalApprovedMinor) {
    flags.add("PO_QUANTITY_MISMATCH");
  }

  const duplicates = await db
    .select({ id: invoices.id })
    .from(invoices)
    .where(and(
      eq(invoices.organizationId, organizationId),
      eq(invoices.invoiceNumber, invoice.invoiceNumber),
    ));
  if (duplicates.length > 1) {
    flags.add("DUPLICATE_INVOICE");
  }

  return { flags: Array.from(flags) };
}
