import { Router, type NextFunction, type Request, type Response } from "express";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { z } from "zod";
import { getConfig } from "./config.js";
import { getPool } from "./db.js";
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from "./security.js";

export interface AuthUser { id: number; name: string; email: string; role: "admin" | "editor"; status: "active" | "disabled" }
interface UserRow extends RowDataPacket, AuthUser { password_hash: string }

const credentialsSchema = z.object({ email: z.string().trim().email().transform((value) => value.toLowerCase()), password: z.string().min(8).max(200) });
const registrationSchema = credentialsSchema.extend({ name: z.string().trim().min(2).max(255), invitationCode: z.string().min(1).max(255) });

function tokenFromRequest(request: Request): string {
  return String(request.cookies?.["athar_session"] ?? "");
}

function setSessionCookie(response: Response, token: string): void {
  const config = getConfig();
  response.cookie("athar_session", token, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSecure ? "none" : "lax",
    maxAge: config.sessionDays * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

async function createSession(userId: number, response: Response): Promise<void> {
  const token = createSessionToken();
  const expiresAt = new Date(Date.now() + getConfig().sessionDays * 24 * 60 * 60 * 1000);
  await getPool().execute("INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)", [userId, hashSessionToken(token), expiresAt]);
  setSessionCookie(response, token);
}

export async function requireAuth(request: Request, response: Response, next: NextFunction): Promise<void> {
  try {
    const token = tokenFromRequest(request);
    if (!token) { response.status(401).json({ message: "يرجى تسجيل الدخول أولًا." }); return; }
    const [rows] = await getPool().execute<UserRow[]>("SELECT u.id, u.name, u.email, u.role, u.status FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > NOW() LIMIT 1", [hashSessionToken(token)]);
    const user = rows[0];
    if (!user || user.status !== "active") { response.status(401).json({ message: "انتهت الجلسة أو الحساب غير متاح." }); return; }
    response.locals.user = { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status } satisfies AuthUser;
    next();
  } catch (error) { next(error); }
}

export function requireAdmin(request: Request, response: Response, next: NextFunction): void {
  const user = response.locals.user as AuthUser | undefined;
  if (user?.role !== "admin") { response.status(403).json({ message: "هذه العملية متاحة لمدير النظام فقط." }); return; }
  next();
}

export const authRouter = Router();

authRouter.post("/login", async (request, response, next) => {
  try {
    const input = credentialsSchema.parse(request.body);
    const [rows] = await getPool().execute<UserRow[]>("SELECT id, name, email, role, status, password_hash FROM users WHERE email = ? LIMIT 1", [input.email]);
    const user = rows[0];
    if (!user || user.status !== "active" || !(await verifyPassword(input.password, user.password_hash))) {
      response.status(401).json({ message: "البريد الإلكتروني أو كلمة المرور غير صحيحة." }); return;
    }
    await createSession(user.id, response);
    response.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status } });
  } catch (error) { next(error); }
});

authRouter.post("/register", async (request, response, next) => {
  try {
    const input = registrationSchema.parse(request.body);
    const invitationCode = getConfig().registrationCode;
    if (!invitationCode || input.invitationCode !== invitationCode) { response.status(403).json({ message: "رمز الدعوة غير صحيح أو التسجيل غير متاح." }); return; }
    const passwordHash = await hashPassword(input.password);
    const [result] = await getPool().execute<ResultSetHeader>("INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, 'editor', 'active')", [input.name, input.email, passwordHash]);
    await createSession(result.insertId, response);
    response.status(201).json({ user: { id: result.insertId, name: input.name, email: input.email, role: "editor", status: "active" } });
  } catch (error) { next(error); }
});

authRouter.get("/me", requireAuth, (_request, response) => response.json({ user: response.locals.user }));

authRouter.post("/logout", async (request, response, next) => {
  try {
    const token = tokenFromRequest(request);
    if (token) await getPool().execute("DELETE FROM sessions WHERE token_hash = ?", [hashSessionToken(token)]);
    response.clearCookie("athar_session", { path: "/" });
    response.json({ ok: true });
  } catch (error) { next(error); }
});
