import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { CheckCircle2, LoaderCircle, Mail, MapPin, Phone, Send } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { isApiConfigured, publicSiteQueryOptions, sendContactMessage } from "@/lib/api";
import type { ContactInput } from "@/lib/types";
import { PageIntro } from "@/components/section-heading";
import { RouteError, RouteNotFound } from "@/components/route-error";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "تواصل مع أثر | لنصنع أثرًا معًا" },
    { name: "description", content: "تواصل مع فريق أثر بشأن مشروع فني أو هدية مؤسسية أو شراكة ثقافية أو استفسار." },
    { property: "og:title", content: "تواصل مع أثر | لنصنع أثرًا معًا" },
    { property: "og:description", content: "أخبرنا عن فكرتك أو شراكتك القادمة، ويسعدنا أن نسمع منك." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicSiteQueryOptions()),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: ContactPage,
});

function ContactPage() {
  const { data: site } = useSuspenseQuery(publicSiteQueryOptions());
  const formRef = useRef<HTMLFormElement>(null);
  const [sent, setSent] = useState(false);
  const mutation = useMutation({
    mutationFn: sendContactMessage,
    onSuccess: () => {
      formRef.current?.reset();
      setSent(true);
      toast.success("وصلتنا رسالتك، شكرًا لتواصلك مع أثر.");
    },
    onError: (error) => toast.error(error.message),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(false);
    const data = new FormData(event.currentTarget);
    const phone = String(data.get("phone") ?? "").trim();
    mutation.mutate({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      subject: String(data.get("subject") ?? ""),
      message: String(data.get("message") ?? ""),
      ...(phone ? { phone } : {}),
    });
  }

  return (
    <main>
      <PageIntro eyebrow="التواصل والدعم" title="كل أثرٍ جميل يبدأ بمحادثة" description="سواء كانت لديك فكرة واضحة أو مجرد سؤال، اكتب لنا ما يدور في بالك وسيتابع فريقنا رسالتك." />
      <section className="site-container grid gap-12 py-20 lg:grid-cols-[0.75fr_1.25fr] lg:py-28">
        <aside>
          <p className="section-eyebrow text-sage">نحن على بُعد رسالة</p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-relaxed text-primary">يسعدنا سماع<br />فكرتك القادمة.</h2>
          <div className="mt-9 space-y-6">
            <a href={`mailto:${site.settings.email}`} className="flex items-start gap-4 border-b border-border pb-6"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary"><Mail className="size-4" /></span><span><span className="block text-xs text-muted-foreground">البريد الإلكتروني</span><span className="mt-1 block text-sm font-semibold" dir="ltr">{site.settings.email}</span></span></a>
            <a href={`tel:${site.settings.phone}`} className="flex items-start gap-4 border-b border-border pb-6"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary"><Phone className="size-4" /></span><span><span className="block text-xs text-muted-foreground">الهاتف</span><span className="mt-1 block text-sm font-semibold" dir="ltr">{site.settings.phone}</span></span></a>
            <div className="flex items-start gap-4 border-b border-border pb-6"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary"><MapPin className="size-4" /></span><span><span className="block text-xs text-muted-foreground">الموقع</span><span className="mt-1 block text-sm font-semibold">{site.settings.location}</span></span></div>
          </div>
          <div className="mt-8 rounded-lg bg-accent/40 p-5 text-sm leading-7 text-accent-foreground">للمشاريع والشراكات، أضف وصفًا موجزًا للفكرة والجمهور والموعد المتوقع لنساعدك بصورة أدق.</div>
        </aside>
        <div className="rounded-xl border border-border bg-card p-6 shadow-editorial sm:p-9">
          <h2 className="font-display text-3xl font-semibold text-primary">أرسل استفسارك</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">تُحفظ الرسالة في لوحة الإدارة ليتمكن الفريق من مراجعتها ومتابعتها.</p>
          {!isApiConfigured ? <p className="mt-5 rounded-md bg-secondary px-4 py-3 text-sm leading-7 text-secondary-foreground">الإرسال يتطلب ربط خادم MySQL. يمكنك تصفح النموذج الآن، ولن نعرض رسالة نجاح قبل حفظ رسالتك فعليًا.</p> : null}
          {sent ? <div role="status" className="mt-5 flex items-center gap-3 rounded-md bg-accent/45 px-4 py-3 text-sm text-accent-foreground"><CheckCircle2 className="size-5" />تم حفظ رسالتك بنجاح.</div> : null}
          <form ref={formRef} onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="form-label">الاسم الكامل<span className="form-field"><input required name="name" autoComplete="name" className="form-input" placeholder="كيف نناديك؟" /></span></label>
            <label className="form-label">البريد الإلكتروني<span className="form-field"><input required type="email" name="email" autoComplete="email" className="form-input" placeholder="name@example.com" dir="ltr" /></span></label>
            <label className="form-label">رقم الهاتف <span className="font-normal text-muted-foreground">(اختياري)</span><span className="form-field"><input type="tel" name="phone" autoComplete="tel" className="form-input" placeholder="+966 ..." dir="ltr" /></span></label>
            <label className="form-label">موضوع الرسالة<span className="form-field"><input required name="subject" className="form-input" placeholder="مشروع، شراكة، استفسار..." /></span></label>
            <label className="form-label sm:col-span-2">رسالتك<textarea required minLength={10} name="message" rows={6} className="rounded-md border border-input bg-background p-4 text-sm leading-7 outline-hidden placeholder:text-muted-foreground/65 focus:border-ring" placeholder="اكتب لنا عن الفكرة أو الاستفسار..." /></label>
            <div className="sm:col-span-2"><button type="submit" disabled={!isApiConfigured || mutation.isPending} className="button-primary">{mutation.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}{mutation.isPending ? "جارٍ حفظ الرسالة..." : "إرسال الرسالة"}</button></div>
          </form>
        </div>
      </section>
      <section className="bg-surface py-20"><div className="site-container max-w-4xl"><p className="section-eyebrow text-sage">أسئلة شائعة</p><h2 className="mt-3 font-display text-4xl font-semibold text-primary">قبل أن ترسل رسالتك</h2><div className="mt-8 divide-y divide-border border-y border-border">{[["هل يمكن تنفيذ فكرة خاصة بالكامل؟", "نعم، نطوّر المفهوم والتصميم والإنتاج وفق القصة والجمهور والميزانية المتفق عليها."], ["هل تتعاملون مع الجهات والشركات؟", "نعم، نقدم حلول الهدايا المؤسسية والإصدارات الخاصة وتنسيق المساحات بالفن."], ["كيف تبدأ الشراكة مع الحرفيين والفنانين؟", "أرسل نبذة عن عملك وروابط أعمالك عبر النموذج، ويراجعها فريق الشراكات."]].map(([question, answer]) => <details key={question} className="group py-5"><summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-primary"><span>{question}</span><span className="text-2xl font-light transition-transform group-open:rotate-45">+</span></summary><p className="mt-4 text-sm leading-8 text-muted-foreground">{answer}</p></details>)}</div></div></section>
    </main>
  );
}
