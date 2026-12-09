import express, { type NextFunction, type Request, type Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { ZodError } from "zod";
import { getConfig } from "./config.js";
import { authRouter } from "./auth.js";
import { publicRouter } from "./public.js";
import { adminRouter } from "./admin.js";

export function createApp() {
  const config = getConfig();
  mkdirSync(resolve(config.uploadDir), { recursive: true });
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || config.publicOrigins.includes(origin)) callback(null, true);
      else callback(new Error("Origin not allowed"));
    },
  }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use("/uploads", express.static(resolve(config.uploadDir), { maxAge: "7d", immutable: true }));
  app.get("/health", (_request, response) => response.json({ ok: true }));
  app.use("/api/public", publicRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/admin", adminRouter);
  app.use((_request, response) => response.status(404).json({ message: "المسار المطلوب غير موجود." }));
  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof ZodError) {
      response.status(400).json({ message: error.issues[0]?.message ?? "بعض البيانات المدخلة غير صحيحة." });
      return;
    }
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") {
      response.status(409).json({ message: "هذا المعرّف أو البريد مستخدم بالفعل." });
      return;
    }
    if (error instanceof Error && (error.name === "MulterError" || error.message === "Origin not allowed")) {
      response.status(400).json({ message: error.name === "MulterError" ? "تعذّر رفع الملف؛ تحقق من حجمه ونوعه." : "مصدر الطلب غير مسموح." });
      return;
    }
    console.error(error);
    response.status(500).json({ message: "تعذّر الاتصال بالخادم أو قاعدة MySQL. حاول مرة أخرى." });
  });
  return app;
}
