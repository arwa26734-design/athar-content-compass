import { createFileRoute, notFound } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, LoaderCircle, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { createAdminRecord, deleteAdminRecord, fetchAdminList, updateAdminRecord, uploadMedia } from "@/lib/api";
import { resourceConfigs, type FieldDefinition, type ResourceConfig } from "@/lib/admin-config";
import { canDeleteContent, canManageResource } from "@/lib/permissions";
import type { AdminRecord } from "@/lib/types";
import { useAuth } from "@/hooks/use-auth";
import { formatArabicDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/$resource")({
  head: () => ({ meta: [
    { title: "إدارة المحتوى | أثر" }, { name: "description", content: "إدارة محتوى موقع أثر." },
    { property: "og:title", content: "إدارة المحتوى | أثر" }, { property: "og:description", content: "لوحة إدارة موقع أثر." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex,nofollow" },
  ] }),
  notFoundComponent: () => <main className="p-8"><h1 className="font-display text-3xl text-primary">قسم الإدارة غير موجود</h1></main>,
  component: AdminResourcePage,
});

function displayValue(key: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "نعم" : "لا";
  if (key === "status") return ({ published: "منشور", draft: "مسودة", new: "جديدة", in_progress: "قيد المتابعة", closed: "مغلقة", active: "نشط", disabled: "موقوف" } as Record<string, string>)[String(value)] ?? String(value);
  if (key === "role") return value === "admin" ? "مدير النظام" : "محرّر محتوى";
  if (key.endsWith("_at") || key === "created_at") return formatArabicDate(String(value));
  const text = String(value);
  return text.length > 75 ? `${text.slice(0, 75)}…` : text;
}

function FieldInput({ field, record }: { field: FieldDefinition; record: AdminRecord | null }) {
  const value = record?.[field.key];
  const id = `field-${field.key}`;
  if (field.type === "checkbox") return <label htmlFor={id} className="flex items-center gap-3 rounded-md border border-border p-4 text-sm font-semibold"><input id={id} name={field.key} type="checkbox" defaultChecked={Boolean(value)} className="size-4 accent-primary" />{field.label}</label>;
  if (field.type === "textarea") return <label htmlFor={id} className={`form-label ${field.full ? "sm:col-span-2" : ""}`}>{field.label}<textarea id={id} name={field.key} required={field.required} defaultValue={String(value ?? "")} rows={5} className="rounded-md border border-input bg-background p-3 text-sm leading-7 outline-hidden focus:border-ring" /></label>;
  if (field.type === "select") return <label htmlFor={id} className="form-label">{field.label}<select id={id} name={field.key} required={field.required} defaultValue={String(value ?? field.options?.[0]?.value ?? "")} className="min-h-12 rounded-md border border-input bg-background px-3 text-sm outline-hidden focus:border-ring">{field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>;
  const type = field.type === "datetime" ? "datetime-local" : field.type === "number" ? "number" : field.type === "url" ? "url" : field.type === "email" ? "email" : field.type === "password" ? "password" : "text";
  const defaultValue = field.type === "datetime" && value ? String(value).slice(0, 16) : String(value ?? (field.type === "number" ? 0 : ""));
  return <label htmlFor={id} className={`form-label ${field.full ? "sm:col-span-2" : ""}`}>{field.label}<input id={id} name={field.key} type={type} required={field.required} defaultValue={defaultValue} placeholder={field.placeholder} dir={field.type === "email" || field.type === "url" || field.type === "password" || field.key === "slug" ? "ltr" : undefined} className="min-h-12 rounded-md border border-input bg-background px-3 text-sm outline-hidden focus:border-ring" /></label>;
}

function RecordModal({ config, record, onClose }: { config: ResourceConfig; record: AdminRecord | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const editing = record !== null;
  const mutation = useMutation({
    mutationFn: (values: Record<string, unknown>) => editing ? updateAdminRecord(config.key, record.id, values) : createAdminRecord(config.key, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", config.key] });
      await queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success(editing ? "تم حفظ التعديلات." : "تمت الإضافة بنجاح.");
      onClose();
    },
    onError: (error) => toast.error(error.message),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values: Record<string, unknown> = {};
    config.fields.forEach((field) => {
      if (editing && field.createOnly) return;
      if (field.type === "checkbox") values[field.key] = data.get(field.key) === "on";
      else if (field.type === "number") values[field.key] = Number(data.get(field.key) ?? 0);
      else if (field.type === "password" && editing && !String(data.get(field.key) ?? "")) return;
      else values[field.key] = String(data.get(field.key) ?? "");
    });
    mutation.mutate(values);
  }

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-primary/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="record-dialog-title">
      <div className="mx-auto my-8 max-w-2xl rounded-xl bg-card p-6 shadow-editorial sm:p-8">
        <div className="flex items-start justify-between gap-4"><div><p className="section-eyebrow text-sage">{editing ? "تعديل" : "إضافة"}</p><h2 id="record-dialog-title" className="mt-2 font-display text-3xl font-semibold text-primary">{editing ? `تعديل ${config.singular}` : `إضافة ${config.singular}`}</h2></div><button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full border border-border" aria-label="إغلاق"><X className="size-4" /></button></div>
        {config.key === "messages" && record ? <div className="mt-6 rounded-lg bg-surface p-5 text-sm leading-7"><p><strong>الاسم:</strong> {String(record["name"] ?? "")}</p><p dir="ltr" className="text-right"><strong>البريد:</strong> {String(record["email"] ?? "")}</p><p><strong>الهاتف:</strong> {String(record["phone"] ?? "—")}</p><p className="mt-3 border-t border-border pt-3"><strong>الموضوع:</strong> {String(record["subject"] ?? "")}</p><p className="mt-2 whitespace-pre-wrap">{String(record["message"] ?? "")}</p></div> : null}
        {config.key === "media" && record?.["url"] ? <div className="mt-6"><img src={String(record["url"])} alt={String(record["alt_text"] ?? "")} className="max-h-64 w-full rounded-lg bg-muted object-contain" /></div> : null}
        <form onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2">
          {config.fields.map((field) => editing && field.createOnly ? <div key={field.key} className="form-label">{field.label}<p className="rounded-md bg-muted px-3 py-3 font-mono text-sm" dir="ltr">{String(record?.[field.key] ?? "")}</p></div> : <FieldInput key={field.key} field={field} record={record} />)}
          <div className="flex gap-3 border-t border-border pt-5 sm:col-span-2"><button type="submit" disabled={mutation.isPending} className="button-primary">{mutation.isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}{mutation.isPending ? "جارٍ الحفظ..." : "حفظ التغييرات"}</button><button type="button" onClick={onClose} className="button-secondary">إلغاء</button></div>
        </form>
      </div>
    </div>
  );
}

function MediaUploadModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ file, alt }: { file: File; alt: string }) => uploadMedia(file, alt),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["admin", "media"] }); toast.success("تم رفع الملف إلى مكتبة الوسائط."); onClose(); },
    onError: (error) => toast.error(error.message),
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get("file");
    if (!(file instanceof File) || file.size === 0) { toast.error("اختر ملفًا للرفع."); return; }
    mutation.mutate({ file, alt: String(data.get("alt_text") ?? "") });
  }
  return <div className="fixed inset-0 z-[70] grid place-items-center bg-primary/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="upload-title"><div className="w-full max-w-lg rounded-xl bg-card p-7 shadow-editorial"><div className="flex items-center justify-between"><h2 id="upload-title" className="font-display text-3xl font-semibold text-primary">رفع ملف جديد</h2><button type="button" onClick={onClose} aria-label="إغلاق" className="grid size-10 place-items-center rounded-full border border-border"><X className="size-4" /></button></div><form onSubmit={submit} className="mt-7 space-y-5"><label className="form-label">الصورة أو الملف<input required type="file" name="file" accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf" className="rounded-md border border-dashed border-input bg-background p-6 text-sm" /></label><label className="form-label">النص البديل للصورة<input name="alt_text" className="min-h-12 rounded-md border border-input bg-background px-3 text-sm" placeholder="وصف موجز للملف" /></label><button disabled={mutation.isPending} className="button-primary w-full" type="submit">{mutation.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}{mutation.isPending ? "جارٍ الرفع..." : "رفع إلى المكتبة"}</button></form></div></div>;
}

function AdminResourcePage() {
  const { resource } = Route.useParams();
  const config = resourceConfigs[resource];
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [modal, setModal] = useState<{ open: boolean; record: AdminRecord | null }>({ open: false, record: null });
  const [uploadOpen, setUploadOpen] = useState(false);
  const authorized = user ? canManageResource(user.role, resource) : false;
  const { data: items = [], isLoading, error } = useQuery({ queryKey: ["admin", resource], queryFn: () => fetchAdminList(resource), enabled: Boolean(config && authorized) });
  const deletion = useMutation({
    mutationFn: (id: number) => deleteAdminRecord(resource, id),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["admin", resource] }); toast.success("تم الحذف."); },
    onError: (reason) => toast.error(reason.message),
  });
  if (!config) throw notFound();
  if (!authorized) return <main className="p-8"><div className="rounded-lg bg-destructive/10 p-6 text-destructive"><h1 className="font-display text-3xl font-semibold">هذا القسم لمدير النظام فقط</h1><p className="mt-2 text-sm">يمكنك متابعة تحرير المحتوى من الأقسام المتاحة لحسابك.</p></div></main>;

  function remove(item: AdminRecord) {
    if (window.confirm(`هل تريد حذف ${config?.singular ?? "هذا العنصر"}؟ لا يمكن التراجع عن هذا الإجراء.`)) deletion.mutate(item.id);
  }

  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="section-eyebrow text-sage">إدارة الموقع</p><h1 className="mt-2 font-display text-4xl font-semibold text-primary">{config.title}</h1><p className="mt-2 text-sm leading-7 text-muted-foreground">{config.description}</p></div>{config.canCreate ? <button type="button" onClick={() => config.key === "media" ? setUploadOpen(true) : setModal({ open: true, record: null })} className="button-primary w-fit">{config.key === "media" ? <Upload className="size-4" /> : <Plus className="size-4" />}{config.key === "media" ? "رفع ملف" : `إضافة ${config.singular}`}</button> : null}</div>
        {error ? <p role="alert" className="mt-6 rounded-md bg-destructive/10 p-4 text-sm text-destructive">{error.message}</p> : null}
        <section className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
          <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-right text-sm"><thead className="bg-surface text-xs text-muted-foreground"><tr>{config.columns.map((column) => <th key={column.key} className="px-5 py-4 font-semibold">{column.label}</th>)}<th className="px-5 py-4 font-semibold">إجراءات</th></tr></thead><tbody className="divide-y divide-border">{items.map((item) => <tr key={item.id} className="hover:bg-muted/35">{config.columns.map((column) => <td key={column.key} className="max-w-xs px-5 py-4"><span className={column.key === "status" ? "rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground" : "text-foreground/80"}>{displayValue(column.key, item[column.key])}</span></td>)}<td className="px-5 py-4"><div className="flex gap-2">{config.key === "media" && item["url"] ? <button type="button" onClick={() => { void navigator.clipboard.writeText(String(item["url"])); toast.success("نُسخ رابط الملف."); }} className="grid size-9 place-items-center rounded-full border border-border text-primary" aria-label="نسخ رابط الملف"><Copy className="size-4" /></button> : null}<button type="button" onClick={() => setModal({ open: true, record: item })} className="grid size-9 place-items-center rounded-full border border-border text-primary" aria-label={config.key === "messages" ? "عرض الرسالة وتحديث حالتها" : "تعديل"}><Pencil className="size-4" /></button>{user && canDeleteContent(user.role) ? <button type="button" disabled={deletion.isPending} onClick={() => remove(item)} className="grid size-9 place-items-center rounded-full border border-destructive/25 text-destructive" aria-label="حذف"><Trash2 className="size-4" /></button> : null}</div></td></tr>)}</tbody></table></div>
          {!isLoading && !items.length ? <div className="p-12 text-center"><p className="font-display text-2xl text-primary">لا توجد عناصر بعد</p><p className="mt-2 text-sm text-muted-foreground">أضف أول عنصر ليظهر هنا وفي الموقع وفق حالة النشر.</p></div> : null}
          {isLoading ? <div className="flex items-center justify-center gap-3 p-12 text-sm text-muted-foreground"><LoaderCircle className="size-5 animate-spin" />جارٍ تحميل البيانات من MySQL...</div> : null}
        </section>
      </div>
      {modal.open ? <RecordModal config={config} record={modal.record} onClose={() => setModal({ open: false, record: null })} /> : null}
      {uploadOpen ? <MediaUploadModal onClose={() => setUploadOpen(false)} /> : null}
    </main>
  );
}
