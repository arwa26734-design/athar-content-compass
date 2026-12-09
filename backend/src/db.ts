import mysql, { type Pool } from "mysql2/promise";
import { getConfig } from "./config.js";

let pool: Pool | undefined;

export function getPool(): Pool {
  if (!pool) {
    pool = mysql.createPool({
      ...getConfig().database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      dateStrings: true,
      decimalNumbers: true,
      charset: "utf8mb4",
    });
  }
  return pool;
}

export async function checkDatabase(): Promise<void> {
  await getPool().query("SELECT 1");
}
