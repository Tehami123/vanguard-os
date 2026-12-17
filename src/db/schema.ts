import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
  vector,
} from "drizzle-orm/pg-core";

export const memberRoleEnum = pgEnum("member_role", ["OWNER", "FINANCE_APPROVER", "AUDITOR", "EMPLOYEE"]);
export const accountTypeEnum = pgEnum("account_type", ["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"]);
export const currencyEnum = pgEnum("currency", ["USD", "EUR", "GBP", "PKR"]);
export const invoiceStatusEnum = pgEnum("invoice_status", ["DRAFT", "PENDING_REVIEW", "FLAGGED", "APPROVED", "PAID", "DISPUTED"]);

export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  baseCurrency: currencyEnum("base_currency").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const members = pgTable("members", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: memberRoleEnum("role").notNull(),
}, (table) => [
  index("members_org_idx").on(table.organizationId),
  uniqueIndex("members_org_user_idx").on(table.organizationId, table.userId),
]);

export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  code: varchar("code", { length: 32 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: accountTypeEnum("type").notNull(),
  currency: currencyEnum("currency").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("accounts_org_idx").on(table.organizationId),
  uniqueIndex("accounts_org_code_currency_idx").on(table.organizationId, table.code, table.currency),
]);

export const journalEntries = pgTable("journal_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  reference: varchar("reference", { length: 255 }).notNull(),
  description: text("description").notNull(),
  idempotencyKey: varchar("idempotency_key", { length: 255 }).notNull(),
  status: varchar("status", { length: 32 }).notNull().default("POSTED"),
  postedAt: timestamp("posted_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("journal_entries_org_idx").on(table.organizationId),
  uniqueIndex("journal_entries_org_idempotency_idx").on(table.organizationId, table.idempotencyKey),
]);

export const journalLines = pgTable("journal_lines", {
  id: uuid("id").primaryKey().defaultRandom(),
  journalEntryId: uuid("journal_entry_id").notNull().references(() => journalEntries.id, { onDelete: "cascade" }),
  accountId: uuid("account_id").notNull().references(() => accounts.id),
  debitMinor: bigint("debit_minor", { mode: "bigint" }).notNull(),
  creditMinor: bigint("credit_minor", { mode: "bigint" }).notNull(),
  currency: currencyEnum("currency").notNull(),
  memo: text("memo"),
}, (table) => [
  index("journal_lines_entry_idx").on(table.journalEntryId),
  index("journal_lines_account_idx").on(table.accountId),
]);

export const vendors = pgTable("vendors", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  taxId: varchar("tax_id", { length: 255 }),
  defaultCurrency: currencyEnum("default_currency").notNull(),
  paymentTermsDays: integer("payment_terms_days").notNull(),
}, (table) => [index("vendors_org_idx").on(table.organizationId)]);

export const contracts = pgTable("contracts", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  vendorId: uuid("vendor_id").notNull().references(() => vendors.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  rateCapMinor: bigint("rate_cap_minor", { mode: "bigint" }).notNull(),
  currency: currencyEnum("currency").notNull(),
  effectiveFrom: timestamp("effective_from", { withTimezone: true }).notNull(),
  effectiveTo: timestamp("effective_to", { withTimezone: true }),
  termsText: text("terms_text").notNull(),
  embedding: vector("embedding", { dimensions: 1536 }),
}, (table) => [
  index("contracts_org_idx").on(table.organizationId),
  index("contracts_vendor_idx").on(table.vendorId),
]);

export const purchaseOrders = pgTable("purchase_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  vendorId: uuid("vendor_id").notNull().references(() => vendors.id),
  contractId: uuid("contract_id").references(() => contracts.id),
  poNumber: varchar("po_number", { length: 255 }).notNull(),
  totalApprovedMinor: bigint("total_approved_minor", { mode: "bigint" }).notNull(),
  currency: currencyEnum("currency").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("APPROVED"),
}, (table) => [
  index("purchase_orders_org_idx").on(table.organizationId),
  uniqueIndex("purchase_orders_org_number_idx").on(table.organizationId, table.poNumber),
]);

export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  vendorId: uuid("vendor_id").notNull().references(() => vendors.id),
  purchaseOrderId: uuid("purchase_order_id").references(() => purchaseOrders.id),
  invoiceNumber: varchar("invoice_number", { length: 255 }).notNull(),
  totalMinor: bigint("total_minor", { mode: "bigint" }).notNull(),
  currency: currencyEnum("currency").notNull(),
  idempotencyKey: varchar("idempotency_key", { length: 255 }).notNull(),
  status: invoiceStatusEnum("status").notNull().default("DRAFT"),
  dueDate: timestamp("due_date", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("invoices_org_idx").on(table.organizationId),
  index("invoices_vendor_idx").on(table.vendorId),
  uniqueIndex("invoices_org_idempotency_idx").on(table.organizationId, table.idempotencyKey),
]);

export const invoiceLineItems = pgTable("invoice_line_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  invoiceId: uuid("invoice_id").notNull().references(() => invoices.id, { onDelete: "cascade" }),
  description: varchar("description", { length: 255 }).notNull(),
  quantity: integer("quantity").notNull(),
  unitPriceMinor: bigint("unit_price_minor", { mode: "bigint" }).notNull(),
  totalMinor: bigint("total_minor", { mode: "bigint" }).notNull(),
  varianceMinor: bigint("variance_minor", { mode: "bigint" }).notNull().default(sql`0`),
  violationReason: text("violation_reason"),
}, (table) => [index("invoice_lines_invoice_idx").on(table.invoiceId)]);

export const spendPolicies = pgTable("spend_policies", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  department: varchar("department", { length: 255 }).notNull(),
  thresholdMinor: bigint("threshold_minor", { mode: "bigint" }).notNull(),
  requiredApprovers: integer("required_approvers").notNull(),
  ruleJson: jsonb("rule_json").notNull(),
  active: boolean("active").notNull().default(true),
}, (table) => [index("spend_policies_org_idx").on(table.organizationId)]);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  sequence: integer("sequence").notNull(),
  prevHash: varchar("prev_hash", { length: 64 }).notNull(),
  currentHash: varchar("current_hash", { length: 64 }).notNull(),
  actorId: uuid("actor_id").notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  entityType: varchar("entity_type", { length: 255 }).notNull(),
  entityId: uuid("entity_id").notNull(),
  diffJson: jsonb("diff_json").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("audit_logs_org_seq_idx").on(table.organizationId, table.sequence),
  uniqueIndex("audit_logs_org_sequence_idx").on(table.organizationId, table.sequence),
]);
