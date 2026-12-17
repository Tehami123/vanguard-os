import { desc, eq } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";
import { WORKSPACE_ORGANIZATION_ID } from "@/server/finance/workspace";
import AuditClient from "@/components/workspace/AuditClient";

export default async function AuditPage() {
  await connection();
  const records = await db
    .select()
    .from(auditLogs)
    .where(eq(auditLogs.organizationId, WORKSPACE_ORGANIZATION_ID))
    .orderBy(desc(auditLogs.sequence));
  const rows = records.map((row) => ({
    id: row.id,
    sequence: row.sequence,
    actorId: row.actorId,
    action: row.action,
    entityType: row.entityType,
    entityId: row.entityId,
    prevHash: row.prevHash,
    currentHash: row.currentHash,
    createdAt: row.createdAt.toISOString(),
  }));
  return <AuditClient rows={rows} />;
}
