import "dotenv/config";

export function getConfig() {
  return {
    port: Number(process.env["DB_PORT"] ?? 3306),
    serverPort: Number(process.env["PORT"] ?? 4000),
    database: {
      host: process.env["DB_HOST"] ?? "127.0.0.1",
      port: Number(process.env["DB_PORT"] ?? 3306),
      database: process.env["DB_NAME"] ?? "athar",
      user: process.env["DB_USER"] ?? "root",
      password: process.env["DB_PASSWORD"] ?? "",
    },
    publicApiUrl: (process.env["PUBLIC_API_URL"] ?? `http://localhost:${Number(process.env["PORT"] ?? 4000)}`).replace(/\/$/, ""),
    publicOrigins: (process.env["PUBLIC_ORIGINS"] ?? "http://localhost:8080").split(",").map((origin) => origin.trim()).filter(Boolean),
    registrationCode: process.env["REGISTRATION_CODE"] ?? "",
    sessionDays: Math.max(1, Number(process.env["SESSION_DAYS"] ?? 7)),
    cookieSecure: process.env["COOKIE_SECURE"] === "true",
    uploadDir: process.env["UPLOAD_DIR"] ?? "uploads",
  };
}
