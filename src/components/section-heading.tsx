import type { ReactNode } from "react";

export function SectionHeading({ eyebrow, title, description, action, light = false }: { eyebrow: string; title: string; description?: string; action?: ReactNode; light?: boolean }) {
  return (
    <div className="mb-12 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
      <div className="max-w-2xl">
        <p className={`section-eyebrow ${light ? "text-primary-foreground/65" : "text-sage"}`}>{eyebrow}</p>
        <h2 className={`mt-4 font-display text-4xl font-semibold leading-[1.35] tracking-tight sm:text-5xl ${light ? "text-primary-foreground" : "text-primary"}`}>{title}</h2>
        {description ? <p className={`mt-5 max-w-xl text-base leading-8 ${light ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{description}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div className="pointer-events-none absolute -left-24 -top-36 size-96 rounded-full border border-primary/10" />
      <div className="pointer-events-none absolute -left-12 -top-24 size-72 rounded-full border border-primary/10" />
      <div className="site-container relative py-20 sm:py-28">
        <p className="section-eyebrow text-sage">{eyebrow}</p>
        <h1 className="mt-5 max-w-4xl font-display text-5xl font-semibold leading-[1.25] tracking-tight text-primary sm:text-6xl">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-9 text-muted-foreground">{description}</p>
      </div>
    </section>
  );
}
