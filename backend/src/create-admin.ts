import { getPool } from "./db.js";
import { hashPassword } from "./security.js";

const [emailInput, password, ...nameParts] = process.argv.slice(2);
const email = emailInput?.trim().toLowerCase();
const name = nameParts.join(" ").trim() || "مدير أثر";

if (!email || !password || password.length < 12 || !email.includes("@")) {
  console.error("Usage: bun run create-admin -- admin@example.com 'a-long-password' 'Admin name'");
  process.exit(1);
}

try {
  const passwordHash = await hashPassword(password);
  await getPool().execute("INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, 'admin', 'active') ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = 'admin', status = 'active'", [name, email, passwordHash]);
  console.log(`Admin account ready for ${email}`);
} finally {
  await getPool().end();
}
