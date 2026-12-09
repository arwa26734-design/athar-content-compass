import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="site-container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="section-eyebrow text-destructive">تعذّر عرض الصفحة</p>
      <h1 className="mt-4 font-display text-4xl font-semibold text-primary">حدث خلل غير متوقع</h1>
      <p className="mt-4 max-w-lg leading-7 text-muted-foreground">{error instanceof Error ? error.message : "يرجى المحاولة مرة أخرى."}</p>
      <div className="mt-7 flex gap-3">
        <button className="button-primary" onClick={() => { void router.invalidate(); reset(); }}><RefreshCw className="size-4" />حاول مجددًا</button>
        <Link to="/" className="button-secondary">العودة للرئيسية</Link>
      </div>
    </main>
  );
}

export function RouteNotFound() {
  return (
    <main className="site-container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-8xl text-secondary">٤٠٤</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-primary">هذه الصفحة غير موجودة</h1>
      <p className="mt-4 text-muted-foreground">ربما نُقل المحتوى أو تغيّر رابطه.</p>
      <Link to="/" className="button-primary mt-7">العودة للرئيسية</Link>
    </main>
  );
}
