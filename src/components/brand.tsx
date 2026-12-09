import { Link } from "@tanstack/react-router";

export function BrandMark({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <path d="M8 37V19C8 10.5 15.2 5 24 5s16 5.5 16 14v18" stroke="currentColor" strokeWidth="3.2" />
      <path d="M16 37V22c0-5.4 3.3-9 8-9s8 3.6 8 9v15" stroke="currentColor" strokeWidth="3.2" />
      <path d="M5 37h38M13 43h22" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="24" cy="25" r="3.5" fill="currentColor" />
    </svg>
  );
}

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" aria-label="أثر — الصفحة الرئيسية" className={`group inline-flex items-center gap-3 ${inverse ? "text-primary-foreground" : "text-primary"}`}>
      <BrandMark className="size-10 transition-transform duration-500 group-hover:-translate-y-0.5" />
      <span className="flex flex-col items-start leading-none">
        <span className="font-display text-3xl font-semibold tracking-tight">أثر</span>
        <span className={`mt-1 text-[9px] font-medium tracking-[0.32em] ${inverse ? "text-primary-foreground/65" : "text-muted-foreground"}`}>ATHAR</span>
      </span>
    </Link>
  );
}
