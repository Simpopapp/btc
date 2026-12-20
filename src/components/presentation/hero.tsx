import { useEffect, useState } from "react";

import { Kicker } from "./chapter";
import {
  AS_OF,
  TARGET_DATE,
  daysBetween,
  formatDateLong,
  formatPct,
  formatSigma,
  formatUsd,
  project,
} from "@/lib/model";

const projection = project();
const HORIZON = daysBetween(AS_OF, TARGET_DATE);

/** Escada de décadas do eixo de preço, usada como textura de fundo. */
const DECADES = [1, 10, 100, 1000, 10_000, 100_000, 1_000_000];
const LOG_MIN = Math.log10(0.1);
const LOG_MAX = Math.log10(1_000_000);
const decadeTop = (value: number) =>
  (1 - (Math.log10(value) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;

function useCountUp(target: number, duration = 1100) {
  const [value, setValue] = useState(target);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setValue(target);
      return;
    }

    const from = target * 0.72;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setValue(from + (target - from) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

export function Hero() {
  const animated = useCountUp(projection.base);

  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {DECADES.map((value) => (
          <div
            key={value}
            className="absolute inset-x-0 border-t border-border/40"
            style={{ top: `${decadeTop(value)}%` }}
          >
            <span className="absolute right-4 -translate-y-1/2 bg-background px-2 font-mono text-[10px] text-muted-foreground/70">
              {value >= 1000 ? `US$ ${value / 1000} mil` : `US$ ${value}`}
            </span>
          </div>
        ))}
      </div>

      <div className="relative mx-auto max-w-[1180px] px-6 pt-16 pb-20 md:px-10 md:pt-24 md:pb-28">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Kicker className="text-primary">projeção aberta</Kicker>
          <Kicker>bitcoin / dólar</Kicker>
          <Kicker>snapshot {formatDateLong(AS_OF)}</Kicker>
        </div>

        <div className="mt-10 md:mt-14">
          <Kicker className="block">valor central do modelo</Kicker>
          <div className="mt-3 flex items-end gap-3 md:gap-5">
            <span className="pb-2 font-mono text-sm tracking-[0.18em] text-muted-foreground md:pb-5 md:text-base">
              US$
            </span>
            <span className="font-display text-[clamp(3.4rem,13.5vw,11.5rem)] leading-[0.82] font-light tracking-[-0.045em] tabular-nums">
              {Math.round(animated).toLocaleString("pt-BR")}
            </span>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-primary/50 pt-4">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-foreground">
              em {formatDateLong(TARGET_DATE)}
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
              {HORIZON} dias a partir de hoje
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
              {formatPct(projection.change)} no horizonte
            </span>
          </div>
        </div>

        <p className="mt-10 max-w-[58ch] font-display text-xl leading-snug text-balance md:text-[1.6rem]">
          A tendência de longo prazo diz {formatUsd(projection.fairTarget)}. Em {HORIZON} dias, o
          preço não chega lá — e este documento mostra exatamente por quê.
        </p>

        <dl className="mt-12 grid grid-cols-1 gap-8 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              preço hoje
            </dt>
            <dd className="mt-2 font-mono text-2xl tabular-nums">{formatUsd(projection.spot)}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              faixa de 90%
            </dt>
            <dd className="mt-2 font-mono text-2xl tabular-nums">
              {formatUsd(projection.band90[0])} <span className="text-muted-foreground">—</span>{" "}
              {formatUsd(projection.band90[1])}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              tendência na data
            </dt>
            <dd className="mt-2 font-mono text-2xl tabular-nums text-primary">
              {formatUsd(projection.fairTarget)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              desvio atual
            </dt>
            <dd className="mt-2 font-mono text-2xl tabular-nums">{formatSigma(projection.zNow)}</dd>
          </div>
        </dl>

        <a
          href="#corredor"
          className="mt-14 inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <span aria-hidden className="inline-block h-8 w-px bg-border" />
          como se chega nesse número
        </a>
      </div>
    </section>
  );
}
