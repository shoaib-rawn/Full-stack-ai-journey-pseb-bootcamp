import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { neon } from "@neondatabase/serverless";

createRequire(import.meta.url)("@next/env").loadEnvConfig(process.cwd());

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing.");
  process.exit(1);
}

try {
  const schema = await readFile(new URL("./account.sql", import.meta.url), "utf8");
  const sql = neon(process.env.DATABASE_URL);
  await sql.transaction(schema.split(";").map((statement) => statement.trim()).filter(Boolean).map((statement) => sql.query(statement)));
  console.log("Account schema ready.");
} catch {
  console.error("Account schema could not be applied. Check the branch and its connection settings.");
  process.exitCode = 1;
}
