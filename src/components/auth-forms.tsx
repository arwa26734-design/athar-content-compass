import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpLeft, KeyRound, LoaderCircle, Mail, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api";
import { Logo } from "./brand";

function AuthError({ message }: { message: string }) {
  return message ? <p role="alert" className="rounded-md bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive">{message}</p> : null;
}

export function LoginForm({ embedded = false }: { embedded?: boolean }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      await login(String(data.get("email") ?? ""), String(data.get("password") ?? ""));
      await navigate({ to: "/admin" });
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "تعذّر الاتصال بالخادم. تأكد من تشغيله ثم حاول مجددًا.");
    } finally {
      setPending(false);
    }
  }

  const form = (
    <form onSubmit={submit} className="space-y-5">
      <AuthError message={error} />
      <label className="form-label">البريد الإلكتروني
        <span className="form-field"><Mail className="size-4" /><input required type="email" name="email" autoComplete="email" className="form-input" placeholder="name@company.com" dir="ltr" /></span>
      </label>
      <label className="form-label">كلمة المرور
        <span className="form-field"><KeyRound className="size-4" /><input required minLength={8} type="password" name="password" autoComplete="current-password" className="form-input" placeholder="••••••••" dir="ltr" /></span>
      </label>
      <button disabled={pending} className="button-primary w-full" type="submit">
        {pending ? <LoaderCircle className="size-4 animate-spin" /> : null}
        {pending ? "جارٍ التحقق..." : "تسجيل الدخول"}
      </button>
    </form>
  );

  if (embedded) return form;

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1fr_0.85fr]">
      <section className="flex items-center justify-center px-6 py-14 sm:px-12">
        <div className="w-full max-w-md">
          <Logo />
          <div className="mt-14">
            <p className="section-eyebrow text-sage">مساحة فريق أثر</p>
            <h1 className="mt-4 font-display text-4xl font-semibold text-primary">مرحبًا بعودتك</h1>
            <p className="mt-3 leading-7 text-muted-foreground">أدخل بيانات حسابك لإدارة المحتوى والرسائل.</p>
          </div>
          <div className="mt-8">{form}</div>
          <p className="mt-7 text-center text-sm text-muted-foreground">لديك دعوة للانضمام؟ <Link to="/register" className="font-semibold text-primary underline underline-offset-4">أنشئ حسابك</Link></p>
          <Link to="/" className="mt-10 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">العودة إلى الموقع <ArrowUpLeft className="size-4" /></Link>
        </div>
      </section>
      <aside className="relative hidden overflow-hidden bg-primary p-14 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-24 -top-24 size-96 rounded-full border border-primary-foreground/10" />
        <div className="absolute -left-12 -top-12 size-72 rounded-full border border-primary-foreground/10" />
        <p className="relative text-xs tracking-[0.25em] text-primary-foreground/50">ATHAR / STUDIO</p>
        <blockquote className="relative font-display text-5xl font-medium leading-[1.6]">«نحفظ المعنى<br />في الأشياء<br />التي نصنعها.»</blockquote>
        <p className="relative max-w-sm text-sm leading-7 text-primary-foreground/60">لوحة موحّدة لإدارة الخدمات والقصص والشراكات والرسائل بصلاحيات واضحة لكل عضو في الفريق.</p>
      </aside>
    </main>
  );
}

export function RegisterForm() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      await register(String(data.get("name") ?? ""), String(data.get("email") ?? ""), String(data.get("password") ?? ""), String(data.get("invitationCode") ?? ""));
      await navigate({ to: "/admin" });
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "تعذّر الاتصال بالخادم. تأكد من تشغيله ثم حاول مجددًا.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="min-h-screen bg-surface px-6 py-12 sm:px-12">
      <Logo />
      <section className="mx-auto mt-10 max-w-lg rounded-xl border border-border bg-card p-7 shadow-editorial sm:p-10">
        <p className="section-eyebrow text-sage">دعوة فريق العمل</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-primary">إنشاء حساب محرّر</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">يمنحك الحساب صلاحيات تحرير المحتوى. إدارة المستخدمين والإعدادات محفوظة لمدير النظام.</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <AuthError message={error} />
          <label className="form-label">الاسم الكامل<span className="form-field"><UserRound className="size-4" /><input required name="name" autoComplete="name" className="form-input" /></span></label>
          <label className="form-label">البريد الإلكتروني<span className="form-field"><Mail className="size-4" /><input required type="email" name="email" autoComplete="email" className="form-input" dir="ltr" /></span></label>
          <label className="form-label">كلمة المرور<span className="form-field"><KeyRound className="size-4" /><input required minLength={8} type="password" name="password" autoComplete="new-password" className="form-input" dir="ltr" /></span></label>
          <label className="form-label">رمز الدعوة<span className="form-field"><KeyRound className="size-4" /><input required name="invitationCode" autoComplete="off" className="form-input" dir="ltr" /></span></label>
          <button disabled={pending} className="button-primary w-full" type="submit">{pending ? "جارٍ إنشاء الحساب..." : "إنشاء الحساب والدخول"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">لديك حساب بالفعل؟ <Link to="/login" className="font-semibold text-primary underline underline-offset-4">سجّل الدخول</Link></p>
      </section>
    </main>
  );
}
