import { Router } from "express";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { z } from "zod";
import { getPool } from "./db.js";

export const publicRouter = Router();

publicRouter.get("/site", async (_request, response, next) => {
  try {
    const pool = getPool();
    const [settingsRows] = await pool.query<RowDataPacket[]>("SELECT setting_key, setting_value FROM site_settings");
    const [pages] = await pool.query<RowDataPacket[]>("SELECT id, title, slug, eyebrow, summary, content, status, sort_order FROM pages WHERE status = 'published' ORDER BY sort_order, id LIMIT 100");
    const [services] = await pool.query<RowDataPacket[]>("SELECT id, title, slug, summary, description, image_url, icon, featured, status, sort_order FROM services WHERE status = 'published' ORDER BY sort_order, id LIMIT 100");
    const [partners] = await pool.query<RowDataPacket[]>("SELECT id, name, slug, description, website_url, logo_url, status, sort_order FROM partners WHERE status = 'published' ORDER BY sort_order, id LIMIT 100");
    const [news] = await pool.query<RowDataPacket[]>("SELECT id, title, slug, excerpt, content, cover_url, published_at, status, featured FROM news WHERE status = 'published' AND published_at <= NOW() ORDER BY published_at DESC LIMIT 100");
    const settings = Object.fromEntries(settingsRows.map((row) => [String(row["setting_key"]), String(row["setting_value"] ?? "")]));
    response.json({ settings, pages, services, partners, news });
  } catch (error) { next(error); }
});

const messageSchema = z.object({
  name: z.string().trim().min(2).max(255),
  email: z.string().trim().email().max(320).transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(50).optional().default(""),
  subject: z.string().trim().min(2).max(500),
  message: z.string().trim().min(10).max(10_000),
});

publicRouter.post("/messages", async (request, response, next) => {
  try {
    const input = messageSchema.parse(request.body);
    const [result] = await getPool().execute<ResultSetHeader>("INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)", [input.name, input.email, input.phone, input.subject, input.message]);
    response.status(201).json({ ok: true, id: result.insertId });
  } catch (error) { next(error); }
});
