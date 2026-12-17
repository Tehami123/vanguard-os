"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  accounts,
  auditLogs,
  invoices,
  journalEntries,
  members,
} from "@/db/schema";
import {
  appendAuditLog,
  postJournalEntry,
  verifyAuditChain,
} from "@/server/finance/ledger";
import type { MemberRole } from "@/server/finance/ledger";
import { WORKSPACE_ACTOR_ID } from "@/server/finance/workspace";

async function requireMember(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  organizationId: string,
  actorId: string,
  allowedRoles: readonly MemberRole[],
) {
  const [member] = await tx
    .select()
    .from(members)
    .where(and(
      eq(members.organizationId, organizationId),
      eq(members.userId, actorId),
    ))
    .limit(1);

  if (!member || !allowedRoles.includes(member.role)) {
    throw new Error("You are not authorized to perform this action.");
  }

  return member;
}

export async function approveAndPostInvoice(
  invoiceId: string,
  organizationId: string,
  actorId: string,
): Promise<{ success: true; journalEntryId: string }> {
  const journalIdempotencyKey = `invoice-approval:${invoiceId}`;

  const result = await db.transaction(async (tx) => {
    const member = await requireMember(
      tx,
      organizationId,
      actorId,
      ["OWNER", "FINANCE_APPROVER"],
    );
    const [invoice] = await tx
      .select()
      .from(invoices)
      .where(and(
        eq(invoices.id, invoiceId),
        eq(invoices.organizationId, organizationId),
      ))
      .limit(1)
      .for("update");

    if (!invoice) {
      throw new Error("Invoice not found.");
    }

    if (invoice.status === "APPROVED") {
      const [existingEntry] = await tx
        .select()
        .from(journalEntries)
        .where(and(
          eq(journalEntries.organizationId, organizationId),
          eq(journalEntries.idempotencyKey, journalIdempotencyKey),
        ))
        .limit(1);
      if (!existingEntry) {
        throw new Error("Approved invoice is missing its ledger posting.");
      }
      return { journalEntryId: existingEntry.id };
    }

    if (invoice.status === "DISPUTED" || invoice.status === "PAID") {
      throw new Error(`Cannot approve an invoice with status ${invoice.status}.`);
    }

    if (invoice.totalMinor <= 0n) {
      throw new Error("Invoice total must be greater than zero.");
    }

    const matchingAccounts = await tx
      .select()
      .from(accounts)
      .where(and(
        eq(accounts.organizationId, organizationId),
        eq(accounts.currency, invoice.currency),
      ));
    const expenseAccount = matchingAccounts.find((account) => account.type === "EXPENSE");
    const payableAccount = matchingAccounts.find((account) => account.type === "LIABILITY");

    if (!expenseAccount || !payableAccount) {
      throw new Error(`No expense and payable accounts are configured for ${invoice.currency}.`);
    }

    const posting = await postJournalEntry({
      organizationId,
      actorId,
      actorRole: member.role,
      reference: invoice.invoiceNumber,
      description: `Invoice approval for ${invoice.invoiceNumber}`,
      idempotencyKey: journalIdempotencyKey,
      lines: [
        {
          accountId: expenseAccount.id,
          debitMinor: invoice.totalMinor,
          creditMinor: 0n,
          currency: invoice.currency,
          memo: `Expense for ${invoice.invoiceNumber}`,
        },
        {
          accountId: payableAccount.id,
          debitMinor: 0n,
          creditMinor: invoice.totalMinor,
          currency: invoice.currency,
          memo: `Accounts payable for ${invoice.invoiceNumber}`,
        },
      ],
    }, tx);

    await tx
      .update(invoices)
      .set({ status: "APPROVED" })
      .where(and(
        eq(invoices.id, invoiceId),
        eq(invoices.organizationId, organizationId),
      ));

    await appendAuditLog(tx, {
      organizationId,
      actorId,
      action: "APPROVE_INVOICE",
      entityType: "invoice",
      entityId: invoiceId,
      diffJson: {
        fromStatus: invoice.status,
        toStatus: "APPROVED",
        idempotencyKey: journalIdempotencyKey,
        journalEntryId: posting.entry.id,
      },
    });

    return { journalEntryId: posting.entry.id };
  });

  revalidatePath("/ap-reconciliation");
  revalidatePath("/ledger");
  revalidatePath("/treasury");
  revalidatePath("/audit");
  return { success: true, journalEntryId: result.journalEntryId };
}

export async function disputeInvoice(
  invoiceId: string,
  organizationId: string,
  actorId: string,
  reason: string,
): Promise<{ success: true }> {
  const trimmedReason = reason.trim();
  if (!trimmedReason) {
    throw new Error("A dispute reason is required.");
  }

  await db.transaction(async (tx) => {
    await requireMember(
      tx,
      organizationId,
      actorId,
      ["OWNER", "FINANCE_APPROVER"],
    );
    const [invoice] = await tx
      .select()
      .from(invoices)
      .where(and(
        eq(invoices.id, invoiceId),
        eq(invoices.organizationId, organizationId),
      ))
      .limit(1)
      .for("update");

    if (!invoice) {
      throw new Error("Invoice not found.");
    }

    if (invoice.status === "DISPUTED") {
      return;
    }
    if (invoice.status === "APPROVED" || invoice.status === "PAID") {
      throw new Error(`Cannot dispute an invoice with status ${invoice.status}.`);
    }

    const idempotencyKey = `invoice-dispute:${invoiceId}`;
    const [existingIdempotencyKey] = await tx
      .select({ id: auditLogs.id })
      .from(auditLogs)
      .where(and(
        eq(auditLogs.organizationId, organizationId),
        sql`${auditLogs.diffJson}->>'idempotencyKey' = ${idempotencyKey}`,
      ))
      .limit(1);
    if (existingIdempotencyKey) {
      throw new Error("This idempotency key has already been used for another mutation.");
    }

    await tx
      .update(invoices)
      .set({ status: "DISPUTED" })
      .where(and(
        eq(invoices.id, invoiceId),
        eq(invoices.organizationId, organizationId),
      ));

    await appendAuditLog(tx, {
      organizationId,
      actorId,
      action: "DISPUTE_INVOICE",
      entityType: "invoice",
      entityId: invoiceId,
      diffJson: {
        fromStatus: invoice.status,
        toStatus: "DISPUTED",
        reason: trimmedReason,
        idempotencyKey,
      },
    });
  });

  revalidatePath("/ap-reconciliation");
  revalidatePath("/audit");
  return { success: true };
}

export async function runAuditVerification(organizationId: string): Promise<{
  valid: boolean;
  checkedCount: number;
  brokenAtSequence?: number;
}> {
  const [member] = await db
    .select()
    .from(members)
    .where(and(
      eq(members.organizationId, organizationId),
      eq(members.userId, WORKSPACE_ACTOR_ID),
    ))
    .limit(1);

  if (!member || !["OWNER", "FINANCE_APPROVER", "AUDITOR"].includes(member.role)) {
    throw new Error("You are not authorized to verify this organization's audit chain.");
  }

  return verifyAuditChain(organizationId);
}
