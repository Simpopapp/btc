import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ChapterProps = {
  number: string;
  kicker: string;
  title: ReactNode;
  lede?: ReactNode;
  id?: string;
  children?: ReactNode;
  className?: string;
};

/** Moldura de um capítulo: numeração, rótulo e régua. */
export function Chapter({ number, kicker, title, lede, id, children, className }: ChapterProps) {
  return (
    <section id={id} className={cn("border-t border-border", className)}>
      <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-x-14 gap-y-8 px-6 py-20 md:grid-cols-[6.5rem_1fr] md:px-10 md:py-28">
        <div className="flex items-baseline gap-4 md:flex-col md:items-start md:gap-3">
          <span className="font-mono text-xs tracking-[0.22em] text-primary">{number}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {kicker}
          </span>
        </div>
        <div className="min-w-0">
          <h2 className="max-w-[24ch] font-display text-[2rem] leading-[1.03] tracking-[-0.02em] text-balance md:text-[2.9rem]">
            {title}
          </h2>
          {lede ? (
            <p className="mt-6 max-w-[60ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
              {lede}
            </p>
          ) : null}
          {children}
        </div>
      </div>
    </section>
  );
}

/** Rótulo mono em caixa alta. */
export function Kicker({
  children,
  className,
}: {
  children: ReactNode;
  className?: string | undefined;
}) {
  return (
    <span
      className={cn(
        "font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

type StatProps = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "primary" | "quiet";
  className?: string;
};

/** Bloco de estatística: rótulo mono + número grande + nota. */
export function Stat({ label, value, hint, tone = "default", className }: StatProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Kicker>{label}</Kicker>
      <span
        className={cn(
          "font-mono text-2xl tabular-nums tracking-tight md:text-[1.75rem]",
          tone === "primary" && "text-primary",
          tone === "quiet" && "text-muted-foreground",
        )}
      >
        {value}
      </span>
      {hint ? <span className="text-sm leading-snug text-muted-foreground">{hint}</span> : null}
    </div>
  );
}

/** Nota de rodapé de um bloco — fonte, data, ressalva. */
export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("mt-6 max-w-[62ch] text-sm leading-relaxed text-muted-foreground", className)}>
      {children}
    </p>
  );
}
