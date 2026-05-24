import type { ReactNode } from "react";

export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <p className="text-sm font-semibold uppercase tracking-[0.08em] text-teal">EduLire IA</p>
      <h1 className="mt-2 text-3xl font-bold text-ink md:text-4xl">{title}</h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-ink/70">{subtitle}</p>
    </div>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <section className="mx-auto max-w-7xl px-4 py-8 md:py-10">{children}</section>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-black/10 bg-white p-5 shadow-soft ${className}`}>{children}</div>;
}

export function StatCard({ label, value, tone = "teal" }: { label: string; value: string | number; tone?: "teal" | "sage" | "coral" | "gold" }) {
  const tones = {
    teal: "border-teal/30 bg-teal/5 text-teal",
    sage: "border-sage/30 bg-sage/5 text-sage",
    coral: "border-coral/30 bg-coral/5 text-coral",
    gold: "border-gold/30 bg-gold/5 text-gold"
  };

  return (
    <div className={`rounded-lg border p-4 ${tones[tone]}`}>
      <p className="text-sm font-medium text-ink/65">{label}</p>
      <p className="mt-2 text-3xl font-bold text-ink">{value}</p>
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/20";

export const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-ink hover:text-white";
