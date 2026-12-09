import { Database, WifiOff } from "lucide-react";
import { isApiConfigured } from "@/lib/api";

export function PreviewDataNotice() {
  if (isApiConfigured) return null;
  return (
    <div className="border-y border-border bg-secondary/45">
      <div className="site-container flex items-start gap-3 py-3 text-xs leading-6 text-secondary-foreground sm:items-center">
        <Database className="mt-1 size-4 shrink-0 text-primary sm:mt-0" aria-hidden="true" />
        <p>تُعرض الآن المحتويات التعريفية الابتدائية للقراءة فقط. بعد ربط خادم MySQL تُقرأ جميع المحتويات والتحديثات مباشرة من قاعدتك.</p>
      </div>
    </div>
  );
}

export function AdminConnectionState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <section className="max-w-xl text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-secondary text-primary">
          <WifiOff className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-muted-foreground">لوحة إدارة أثر</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-primary">خطوة واحدة قبل الإدارة</h1>
        <p className="mt-5 leading-8 text-muted-foreground">
          الواجهات جاهزة، لكن تسجيل الدخول والحفظ يحتاجان إلى تشغيل خادم Node.js وإضافة عنوانه إلى إعدادات الموقع. لم ننشئ قاعدة بيانات بديلة أو حسابًا تجريبيًا.
        </p>
        <div className="mt-8 rounded-lg border border-border bg-card p-5 text-right text-sm leading-7">
          <p className="font-semibold text-foreground">عند جاهزية الخادم</p>
          <p className="mt-2 text-muted-foreground">شغّل ملف الجداول في MySQL، أنشئ أول مدير، ثم أضف VITE_API_URL إلى إعدادات البيئة. ستظهر صفحة الدخول هنا تلقائيًا.</p>
        </div>
      </section>
    </main>
  );
}
