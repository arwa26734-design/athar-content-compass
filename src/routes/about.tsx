import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Eye, HeartHandshake, Sparkles } from "lucide-react";
import { publicSiteQueryOptions } from "@/lib/api";
import { editorialImages } from "@/lib/starter-content";
import { PageIntro, SectionHeading } from "@/components/section-heading";
import { RouteError, RouteNotFound } from "@/components/route-error";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [
    { title: "عن أثر | حكاية تبدأ من الثقافة" },
    { name: "description", content: "تعرّف على رؤية أثر ورسالتها وطريقتها في تحويل القصص الثقافية إلى منتجات فنية معاصرة." },
    { property: "og:title", content: "عن أثر | حكاية تبدأ من الثقافة" },
    { property: "og:description", content: "نصمّم بفضول، وننتج بعناية، ونروي بصدق." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { property: "og:image", content: editorialImages.craft },
    { name: "twitter:image", content: editorialImages.craft },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicSiteQueryOptions()),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: AboutPage,
});

function AboutPage() {
  const { data: site } = useSuspenseQuery(publicSiteQueryOptions());
  const about = site.pages.find((page) => page.slug === "about");
  return (
    <main>
      <PageIntro eyebrow="عن أثر" title="نصنع ما يبقى، من حكاياتٍ تستحق أن تُروى" description={about?.summary ?? "نرى في كل حكاية مادةً للجمال، وفي كل تفصيل ثقافي فرصةً لأثر جديد."} />
      <section className="site-container grid items-center gap-14 py-20 lg:grid-cols-2 lg:py-28">
        <div className="relative">
          <img src={editorialImages.craft} alt="صناعة عمل فني من الورق والحفر والأصباغ" fetchPriority="high" width={1104} height={1472} className="aspect-[4/4.7] w-full rounded-t-[7rem] rounded-bl-[2rem] object-cover" />
          <p className="absolute -bottom-6 -left-3 rounded-lg bg-primary px-7 py-5 font-display text-2xl text-primary-foreground shadow-editorial">حكاية • مادة • أثر</p>
        </div>
        <div>
          <p className="section-eyebrow text-sage">من نحن</p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.45] text-primary">استوديو للثقافة<br />بصيغةٍ يمكن اقتناؤها</h2>
          <p className="mt-6 text-base leading-9 text-muted-foreground">{about?.content}</p>
          <p className="mt-4 text-base leading-9 text-muted-foreground">نعمل عند نقطة التقاء الفنان بالحرفي، والمصمم بالباحث، والمنتج بالإنسان الذي سيحتفظ به. لذلك لا نبحث عن أشكال جميلة فحسب، بل عن علاقة صادقة بين القطعة وصاحبها.</p>
          <Link to="/services" className="button-primary mt-8">اكتشف طريقة عملنا <ArrowLeft className="size-4" /></Link>
        </div>
      </section>

      <section className="bg-surface py-20 sm:py-28">
        <div className="site-container">
          <SectionHeading eyebrow="ما يحرّكنا" title="رؤية واضحة، ورسالة صادقة" />
          <div className="grid gap-7 md:grid-cols-3">
            {[
              { icon: Eye, title: "رؤيتنا", text: site.pages.find((page) => page.slug === "vision")?.summary ?? "أن تصبح الثقافة جزءًا حيًّا من تفاصيل الحياة اليومية." },
              { icon: HeartHandshake, title: "رسالتنا", text: site.pages.find((page) => page.slug === "mission")?.summary ?? "نصمّم بفضول، وننتج بعناية، ونروي بصدق." },
              { icon: Sparkles, title: "قيمتنا", text: "أصالة الفكرة، جودة التنفيذ، واحترام الإنسان والمادة والسياق الثقافي." },
            ].map((item) => (
              <article key={item.title} className="border-t border-primary/20 pt-7">
                <item.icon className="size-6 text-sage" />
                <h3 className="mt-5 font-display text-3xl font-semibold text-primary">{item.title}</h3>
                <p className="mt-4 leading-8 text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="site-container py-20 sm:py-28">
        <SectionHeading eyebrow="رحلة العمل" title="من الحكاية الأولى إلى التفاصيل الأخيرة" description="عملية واضحة تشاركك فيها القرارات المهمة، وتحافظ على روح الفكرة في كل مرحلة." />
        <ol className="grid gap-8 md:grid-cols-4">
          {[
            ["نستمع ونبحث", "نفهم المناسبة والجمهور والسياق، ونجمع المراجع والقصص."],
            ["نرسم الاتجاه", "نطوّر الفكرة البصرية والمواد ونماذج الأولية."],
            ["نصنع بعناية", "ننسّق الإنتاج مع الحرفيين ونراجع كل تفصيل."],
            ["نروي الأثر", "نسلّم المنتج وقصته وتجربته الكاملة ليصل بمعناه."],
          ].map(([title, text], index) => (
            <li key={title} className="relative border-r border-border pr-6">
              <span className="font-display text-5xl text-secondary">٠{index + 1}</span>
              <h3 className="mt-3 font-display text-2xl font-semibold text-primary">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
