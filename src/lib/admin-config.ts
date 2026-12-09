export type FieldType = "text" | "textarea" | "select" | "number" | "checkbox" | "url" | "email" | "password" | "datetime";

export interface FieldDefinition {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  createOnly?: boolean;
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
  full?: boolean;
}

export interface ResourceConfig {
  key: string;
  title: string;
  singular: string;
  description: string;
  fields: FieldDefinition[];
  columns: Array<{ key: string; label: string }>;
  canCreate: boolean;
  adminOnly?: boolean;
}

const statusOptions = [{ value: "published", label: "منشور" }, { value: "draft", label: "مسودة" }];

export const resourceConfigs: Record<string, ResourceConfig> = {
  pages: {
    key: "pages", title: "الصفحات والمحتوى", singular: "صفحة", description: "حرّر النصوص التعريفية والرؤية والرسالة ومحتوى الصفحات.", canCreate: true,
    columns: [{ key: "title", label: "الصفحة" }, { key: "slug", label: "المعرّف" }, { key: "status", label: "الحالة" }],
    fields: [
      { key: "title", label: "عنوان الصفحة", type: "text", required: true }, { key: "slug", label: "المعرّف اللاتيني", type: "text", required: true, placeholder: "about" },
      { key: "eyebrow", label: "العنوان الصغير", type: "text" }, { key: "status", label: "الحالة", type: "select", options: statusOptions, required: true },
      { key: "summary", label: "الملخص", type: "textarea", required: true, full: true }, { key: "content", label: "المحتوى", type: "textarea", required: true, full: true },
      { key: "sort_order", label: "ترتيب العرض", type: "number" },
    ],
  },
  services: {
    key: "services", title: "الخدمات", singular: "خدمة", description: "أضف الخدمات الفنية وحدّد صورها وترتيبها وحالة نشرها.", canCreate: true,
    columns: [{ key: "title", label: "الخدمة" }, { key: "slug", label: "المعرّف" }, { key: "featured", label: "مميزة" }, { key: "status", label: "الحالة" }],
    fields: [
      { key: "title", label: "اسم الخدمة", type: "text", required: true }, { key: "slug", label: "المعرّف اللاتيني", type: "text", required: true },
      { key: "summary", label: "الملخص", type: "textarea", required: true, full: true }, { key: "description", label: "الوصف التفصيلي", type: "textarea", required: true, full: true },
      { key: "image_url", label: "رابط الصورة", type: "url", full: true }, { key: "icon", label: "اسم الأيقونة", type: "text", placeholder: "shapes" },
      { key: "sort_order", label: "ترتيب العرض", type: "number" }, { key: "status", label: "الحالة", type: "select", options: statusOptions, required: true },
      { key: "featured", label: "إظهار ضمن المختارات", type: "checkbox", full: true },
    ],
  },
  news: {
    key: "news", title: "الأخبار والفعاليات", singular: "خبر", description: "انشر أخبار الشركة وقصص الإصدارات والفعاليات.", canCreate: true,
    columns: [{ key: "title", label: "العنوان" }, { key: "published_at", label: "تاريخ النشر" }, { key: "status", label: "الحالة" }],
    fields: [
      { key: "title", label: "عنوان الخبر", type: "text", required: true }, { key: "slug", label: "المعرّف اللاتيني", type: "text", required: true },
      { key: "excerpt", label: "المقدمة", type: "textarea", required: true, full: true }, { key: "content", label: "نص الخبر", type: "textarea", required: true, full: true },
      { key: "cover_url", label: "رابط صورة الغلاف", type: "url", full: true }, { key: "published_at", label: "تاريخ النشر", type: "datetime", required: true },
      { key: "status", label: "الحالة", type: "select", options: statusOptions, required: true }, { key: "featured", label: "خبر مميز", type: "checkbox" },
    ],
  },
  partners: {
    key: "partners", title: "الشركاء", singular: "شريك", description: "أدر أسماء الشركاء وشعاراتهم وروابطهم ومعلوماتهم.", canCreate: true,
    columns: [{ key: "name", label: "الشريك" }, { key: "website_url", label: "الموقع" }, { key: "status", label: "الحالة" }],
    fields: [
      { key: "name", label: "اسم الشريك", type: "text", required: true }, { key: "slug", label: "المعرّف اللاتيني", type: "text", required: true },
      { key: "description", label: "نبذة عن الشراكة", type: "textarea", required: true, full: true }, { key: "website_url", label: "رابط الموقع", type: "url" },
      { key: "logo_url", label: "رابط الشعار", type: "url" }, { key: "sort_order", label: "ترتيب العرض", type: "number" },
      { key: "status", label: "الحالة", type: "select", options: statusOptions, required: true },
    ],
  },
  messages: {
    key: "messages", title: "رسائل التواصل", singular: "رسالة", description: "راجع الاستفسارات وحدّث حالة متابعتها.", canCreate: false,
    columns: [{ key: "name", label: "المرسل" }, { key: "subject", label: "الموضوع" }, { key: "status", label: "الحالة" }, { key: "created_at", label: "تاريخ الوصول" }],
    fields: [{ key: "status", label: "حالة المتابعة", type: "select", required: true, options: [{ value: "new", label: "جديدة" }, { value: "in_progress", label: "قيد المتابعة" }, { value: "closed", label: "مغلقة" }] }],
  },
  users: {
    key: "users", title: "المستخدمون والصلاحيات", singular: "مستخدم", description: "أنشئ حسابات الفريق وحدّد دور كل مستخدم وحالته.", canCreate: true, adminOnly: true,
    columns: [{ key: "name", label: "الاسم" }, { key: "email", label: "البريد" }, { key: "role", label: "الدور" }, { key: "status", label: "الحالة" }],
    fields: [
      { key: "name", label: "الاسم الكامل", type: "text", required: true }, { key: "email", label: "البريد الإلكتروني", type: "email", required: true },
      { key: "role", label: "الدور", type: "select", required: true, options: [{ value: "admin", label: "مدير النظام" }, { value: "editor", label: "محرّر محتوى" }] },
      { key: "status", label: "الحالة", type: "select", required: true, options: [{ value: "active", label: "نشط" }, { value: "disabled", label: "موقوف" }] },
      { key: "password", label: "كلمة المرور (اتركها فارغة عند عدم التغيير)", type: "password", full: true },
    ],
  },
  settings: {
    key: "settings", title: "إعدادات الموقع", singular: "إعداد", description: "حدّث بيانات التواصل والوصف والروابط المستخدمة في الموقع.", canCreate: true, adminOnly: true,
    columns: [{ key: "setting_key", label: "الإعداد" }, { key: "setting_value", label: "القيمة" }, { key: "description", label: "الوصف" }],
    fields: [
      { key: "setting_key", label: "مفتاح الإعداد", type: "text", required: true, createOnly: true }, { key: "setting_value", label: "القيمة", type: "textarea", required: true, full: true },
      { key: "description", label: "وصف داخلي", type: "text", full: true },
    ],
  },
  media: {
    key: "media", title: "مكتبة الوسائط", singular: "ملف", description: "ارفع الصور والشعارات وحدّث النصوص البديلة لها.", canCreate: true,
    columns: [{ key: "original_name", label: "الملف" }, { key: "mime_type", label: "النوع" }, { key: "alt_text", label: "النص البديل" }, { key: "created_at", label: "تاريخ الرفع" }],
    fields: [{ key: "alt_text", label: "النص البديل", type: "text", full: true }, { key: "caption", label: "التعليق", type: "text", full: true }],
  },
};
