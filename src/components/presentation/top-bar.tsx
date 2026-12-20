import { Link } from "@tanstack/react-router";

import { AS_OF, SPOT, TARGET_DATE, formatUsd } from "@/lib/model";

const SHORT_DATE = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

function short(iso: string) {
  return SHORT_DATE.format(new Date(`${iso}T00:00:00Z`));
}

export function TopBar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-6 py-3 md:px-10">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-foreground">
            BTC / USD
          </span>
          <span className="hidden font-mono text-[11px] tabular-nums text-muted-foreground sm:inline">
            {formatUsd(SPOT)}
          </span>
        </div>
        <nav className="flex items-center gap-5">
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground md:inline">
            alvo {short(TARGET_DATE)}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            dados {short(AS_OF)}
          </span>
          <Link
            to="/modelo"
            className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
          >
            metodologia
          </Link>
        </nav>
      </div>
    </header>
  );
}
