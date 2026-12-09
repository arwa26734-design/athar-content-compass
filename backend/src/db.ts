import mysql, { type Pool } from "mysql2/promise";
import { getConfig } from "./config.js";

let pool: Pool | undefined;

export function getPool(): Pool {
  if (!pool) {
    pool = mysql.createPool({
      ...getConfig().database,
      ssl:
        process.env.DB_SSL === "true"
          ? { minVersion: "TLSv1.2" }
          : undefined,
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
