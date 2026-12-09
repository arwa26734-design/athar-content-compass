import { Router, type Request, type Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { extname, resolve } from "node:path";
import { unlink } from "node:fs/promises";
import { getConfig } from "./config.js";
import { getPool } from "./db.js";
import { requireAdmin, requireAuth, type AuthUser } from "./auth.js";
import { canDeleteResource, canWriteResource, publicResourceName, resourceSchemas } from "./resources.js";
import { hashPassword } from "./security.js";

export const adminRouter = Router();
adminRouter.use(requireAuth);

function currentUser(response: Response): AuthUser {
  return response.locals.user as AuthUser;
}

function cleanRecord(resource: string, record: RowDataPacket): RowDataPacket {
  if (resource === "users") delete record["password_hash"];
  return record;
}

adminRouter.get("/dashboard", async (_request, response, next) => {
  try {
    const [rows] = await getPool().query<RowDataPacket[]>(`SELECT
      (SELECT COUNT(*) FROM services) AS services,
      (SELECT COUNT(*) FROM partners) AS partners,
      (SELECT COUNT(*) FROM news) AS news,
      (SELECT COUNT(*) FROM contact_messages) AS messages,
      (SELECT COUNT(*) FROM contact_messages WHERE status = 'new') AS unread_messages,
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM media) AS media`);
    const [recent] = await getPool().query<RowDataPacket[]>("SELECT id, name, subject, status, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 5");
    response.json({ ...rows[0], recent_messages: recent });
  } catch (error) { next(error); }
});

const upload = multer({
  storage: multer.diskStorage({
    destination: (_request, _file, callback) => callback(null, resolve(getConfig().uploadDir)),
    filename: (_request, file, callback) => callback(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_request, file, callback) => {
    const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/svg+xml", "application/pdf"]);
    callback(null, allowed.has(file.mimetype));
  },
});

adminRouter.post("/media/upload", upload.single("file"), async (request, response, next) => {
  try {
    if (!canWriteResource(currentUser(response).role, "media")) { response.status(403).json({ message: "لا تملك صلاحية رفع الوسائط." }); return; }
    if (!request.file) { response.status(400).json({ message: "اختر صورة أو ملف PDF بصيغة مدعومة." }); return; }
    const url = `${getConfig().publicApiUrl}/uploads/${request.file.filename}`;
    const [result] = await getPool().execute<ResultSetHeader>("INSERT INTO media (file_name, original_name, file_path, url, mime_type, size_bytes, alt_text, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [request.file.filename, request.file.originalname, request.file.path, url, request.file.mimetype, request.file.size, String(request.body["alt_text"] ?? ""), currentUser(response).id]);
    const [rows] = await getPool().execute<RowDataPacket[]>("SELECT * FROM media WHERE id = ?", [result.insertId]);
    response.status(201).json({ item: rows[0] });
  } catch (error) { next(error); }
});

adminRouter.get("/:resource", async (request, response, next) => {
  try {
    const resource = String(request.params["resource"]);
    const table = publicResourceName(resource);
    if (!table || !canWriteResource(currentUser(response).role, resource)) { response.status(404).json({ message: "القسم المطلوب غير موجود." }); return; }
    const select = resource === "users" ? "id, name, email, role, status, created_at, updated_at" : "*";
    const order = resource === "settings" ? "setting_key" : resource === "pages" || resource === "services" || resource === "partners" ? "sort_order, id" : "id DESC";
    const [rows] = await getPool().query<RowDataPacket[]>(`SELECT ${select} FROM ${table} ORDER BY ${order} LIMIT 250`);
    response.json({ items: rows });
  } catch (error) { next(error); }
});

adminRouter.post("/:resource", async (request, response, next) => {
  try {
    const resource = String(request.params["resource"]);
    const table = publicResourceName(resource);
    const schema = resourceSchemas[resource];
    if (!table || !schema || !canWriteResource(currentUser(response).role, resource)) { response.status(404).json({ message: "القسم المطلوب غير موجود." }); return; }
    if (resource === "media") { response.status(405).json({ message: "استخدم رفع الملفات لإضافة الوسائط." }); return; }
    if (resource === "messages") { response.status(405).json({ message: "تُنشأ الرسائل من نموذج التواصل العام." }); return; }
    const values = schema.parse(request.body) as Record<string, unknown>;
    if (resource === "users") {
      if (!values["password"]) { response.status(400).json({ message: "كلمة المرور مطلوبة للمستخدم الجديد." }); return; }
      values["password_hash"] = await hashPassword(String(values["password"]));
      delete values["password"];
    }
    if (resource === "news" && values["published_at"]) values["published_at"] = new Date(String(values["published_at"]));
    const entries = Object.entries(values);
    const columns = entries.map(([key]) => key);
    const placeholders = entries.map(() => "?").join(", ");
    const parameters = entries.map(([, value]) => value) as Array<string | number | boolean | Date | null>;
    const [result] = await getPool().execute<ResultSetHeader>(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders})`, parameters);
    const [rows] = await getPool().execute<RowDataPacket[]>(`SELECT * FROM ${table} WHERE id = ?`, [result.insertId]);
    const item = rows[0];
    response.status(201).json({ item: item ? cleanRecord(resource, item) : null });
  } catch (error) { next(error); }
});

adminRouter.patch("/:resource/:id", async (request, response, next) => {
  try {
    const resource = String(request.params["resource"]);
    const table = publicResourceName(resource);
    const schema = resourceSchemas[resource];
    const id = Number(request.params["id"]);
    if (!table || !schema || !Number.isInteger(id) || !canWriteResource(currentUser(response).role, resource)) { response.status(404).json({ message: "العنصر المطلوب غير موجود." }); return; }
    const values = schema.partial().parse(request.body) as Record<string, unknown>;
    delete values["id"];
    if (resource === "settings") delete values["setting_key"];
    if (resource === "users" && values["password"]) {
      values["password_hash"] = await hashPassword(String(values["password"]));
      delete values["password"];
    }
    if (resource === "news" && values["published_at"]) values["published_at"] = new Date(String(values["published_at"]));
    const entries = Object.entries(values);
    if (!entries.length) { response.status(400).json({ message: "لا توجد تغييرات للحفظ." }); return; }
    const assignments = entries.map(([key]) => `${key} = ?`).join(", ");
    const parameters = [...entries.map(([, value]) => value), id] as Array<string | number | boolean | Date | null>;
    await getPool().execute(`UPDATE ${table} SET ${assignments} WHERE id = ?`, parameters);
    const [rows] = await getPool().execute<RowDataPacket[]>(`SELECT * FROM ${table} WHERE id = ?`, [id]);
    const item = rows[0];
    if (!item) { response.status(404).json({ message: "العنصر المطلوب غير موجود." }); return; }
    response.json({ item: cleanRecord(resource, item) });
  } catch (error) { next(error); }
});

adminRouter.delete("/:resource/:id", requireAdmin, async (request, response, next) => {
  try {
    const resource = String(request.params["resource"]);
    const table = publicResourceName(resource);
    const id = Number(request.params["id"]);
    if (!table || !Number.isInteger(id) || !canDeleteResource(currentUser(response).role, resource)) { response.status(404).json({ message: "العنصر المطلوب غير موجود." }); return; }
    if (resource === "users" && id === currentUser(response).id) { response.status(400).json({ message: "لا يمكنك حذف حسابك أثناء استخدامه." }); return; }
    const [existing] = await getPool().execute<RowDataPacket[]>(`SELECT * FROM ${table} WHERE id = ?`, [id]);
    const record = existing[0];
    if (!record) { response.status(404).json({ message: "العنصر المطلوب غير موجود." }); return; }
    await getPool().execute(`DELETE FROM ${table} WHERE id = ?`, [id]);
    if (resource === "media" && record["file_path"]) {
      await unlink(String(record["file_path"])).catch(() => undefined);
    }
    response.json({ ok: true });
  } catch (error) { next(error); }
});
