import { loadEnvConfig } from "@next/env";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

loadEnvConfig(process.cwd());

const databaseUrl = process.env.DATABASE_URL;

const client = postgres(databaseUrl ?? "", { prepare: false });

export const db = drizzle(client);

export async function closeDb(): Promise<void> {
  await client.end();
}
