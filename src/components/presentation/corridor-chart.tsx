import type { CSSProperties } from "react";

import { MARKET, formatUsd, type Projection, type SeriesPoint } from "@/lib/model";

const W = 1000;
const H = 520;
const PAD = { top: 30, right: 118, bottom: 44, left: 6 };
const INNER_W = W - PAD.left - PAD.right;
const INNER_H = H - PAD.top - PAD.bottom;

const toMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

function decadeLabel(value: number) {
  if (value >= 1_000_000) return "US$ 1 mi";
  if (value >= 1000) return `US$ ${value / 1000} mil`;
  if (value >= 1) return `US$ ${value}`;
  return `US$ ${value.toFixed(2).replace(".", ",")}`;
}

type Props = {
  series: SeriesPoint[];
  projection: Projection;
};

/**
 * Gráfico central: corredor de potência ±1σ, preço mensal, halvings e o
 * ponto de projeção. Escala Y logarítmica — 10× de preço ocupa altura
 * constante.
 */
export function CorridorChart({ series, projection }: Props) {
  const tMin = series[0]?.t ?? Date.parse("2010-08-18T00:00:00Z");
  const tMax = toMs(projection.target);
  const spotMs = toMs(projection.asOf);

  const prices = [
    ...series.flatMap((p) => [p.price, p.lower, p.upper]),
    projection.spot,
    projection.fairTarget * 10 ** 0.32,
  ];
  const logMin = Math.log10(Math.min(...prices) * 0.9);
  const logMax = Math.log10(Math.max(...prices) * 1.08);

  // Coordenadas arredondadas: servidor e cliente precisam produzir exatamente
  // os mesmos atributos, ou a hidratação acusa divergência de ponto flutuante.
  const round = (value: number) => Math.round(value * 100) / 100;
  const x = (t: number) => round(PAD.left + ((t - tMin) / (tMax - tMin)) * INNER_W);
  const y = (price: number) =>
    round(PAD.top + (1 - (Math.log10(price) - logMin) / (logMax - logMin)) * INNER_H);

  const toPath = (points: readonly (readonly [number, number])[]) =>
    points
      .map(([t, p], index) => `${index === 0 ? "M" : "L"}${x(t).toFixed(2)},${y(p).toFixed(2)}`)
      .join(" ");

  const pricePath = toPath([
    ...series.map((p) => [p.t, p.price] as const),
    [spotMs, projection.spot] as const,
  ]);
  const trendPath = toPath(series.map((p) => [p.t, p.trend] as const));
  const bandPath = (() => {
    const up = series.map((p) => `${x(p.t).toFixed(2)},${y(p.upper).toFixed(2)}`);
    const down = [...series].reverse().map((p) => `${x(p.t).toFixed(2)},${y(p.lower).toFixed(2)}`);
    return `M${up.join(" L")} L${down.join(" L")} Z`;
  })();

  const decades = [0.01, 0.1, 1, 10, 100, 1000, 10_000, 100_000, 1_000_000].filter((value) => {
    const log = Math.log10(value);
    return log > logMin && log < logMax;
  });

  const years: number[] = [];
  for (let year = 2011; year <= 2027; year += 2) {
    years.push(Date.UTC(year, 0, 1));
  }

  const trendY = y(projection.fairTarget);
  const priceY = y(projection.spot);
  const targetX = x(tMax);
  const spotX = x(spotMs);
  const gapLabelY = (trendY + priceY) / 2;

  return (
    <figure className="mt-12">
      <figcaption className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        <span className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-2.5 w-6 bg-primary/80" /> tendência (lei de
          potência)
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-2.5 w-6 bg-chart-2/80" /> preço mensal
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-2.5 w-6 bg-chart-3/40" /> corredor ±1σ
        </span>
      </figcaption>

      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-labelledby="corridor-title corridor-desc"
            className="block h-auto w-full"
          >
            <title id="corridor-title">Corredor de potência do Bitcoin e ponto de projeção</title>
            <desc id="corridor-desc">
              Escala logarítmica de preço entre 2010 e 2027. O preço mensal acompanha a tendência de
              longo prazo, que vale {formatUsd(projection.fairTarget)} em 5 de janeiro de 2027. O
              preço atual é {formatUsd(projection.spot)} e a projeção para essa data é{" "}
              {formatUsd(projection.base)} — cerca de três vezes abaixo da tendência.
            </desc>

            {decades.map((value) => (
              <g key={value}>
                <line
                  x1={PAD.left}
                  x2={W - PAD.right}
                  y1={y(value)}
                  y2={y(value)}
                  className="stroke-border"
                  strokeWidth={1}
                  strokeDasharray="1 5"
                />
                <text
                  x={PAD.left + 2}
                  y={y(value) - 5}
                  className="fill-muted-foreground font-mono"
                  fontSize={11}
                >
                  {decadeLabel(value)}
                </text>
              </g>
            ))}

            {years.map((year) => (
              <g key={year}>
                <line
                  x1={x(year)}
                  x2={x(year)}
                  y1={PAD.top + INNER_H}
                  y2={PAD.top + INNER_H + 5}
                  className="stroke-border"
                  strokeWidth={1}
                />
                <text
                  x={x(year)}
                  y={PAD.top + INNER_H + 19}
                  textAnchor="middle"
                  className="fill-muted-foreground font-mono"
                  fontSize={11}
                >
                  {new Date(year).getUTCFullYear()}
                </text>
              </g>
            ))}

            <path d={bandPath} className="fill-chart-3/15" />

            {MARKET.halvings.map((halving, index) => {
              const hx = x(toMs(halving.date));
              return (
                <g key={halving.date}>
                  <line
                    x1={hx}
                    x2={hx}
                    y1={PAD.top}
                    y2={PAD.top + INNER_H}
                    className="stroke-chart-3"
                    strokeWidth={1}
                    strokeDasharray="2 4"
                    opacity={0.55}
                  />
                  <text
                    x={hx + 4}
                    y={PAD.top + 12}
                    className="fill-muted-foreground font-mono"
                    fontSize={9}
                    letterSpacing={1}
                  >
                    {`H${index + 1}`}
                  </text>
                </g>
              );
            })}

            <path
              d={trendPath}
              fill="none"
              className="trace-in stroke-primary"
              strokeWidth={1.6}
              style={{ "--trace-length": 2400 } as CSSProperties}
            />
            <path
              d={pricePath}
              fill="none"
              className="trace-in stroke-chart-2"
              strokeWidth={1.5}
              style={{ "--trace-length": 3200 } as CSSProperties}
            />

            {/* Conector da projeção: do preço até a tendência, na data-alvo. */}
            <line
              x1={targetX}
              x2={targetX}
              y1={priceY}
              y2={trendY}
              className="stroke-primary"
              strokeWidth={1}
              strokeDasharray="3 4"
              opacity={0.6}
            />
            <circle cx={targetX} cy={trendY} r={3} className="fill-primary" />
            <circle
              cx={targetX}
              cy={priceY}
              r={4}
              className="fill-background stroke-chart-2"
              strokeWidth={2}
            />
            <circle cx={spotX} cy={y(projection.base)} r={6} className="fill-primary/20" />
            <circle cx={spotX} cy={y(projection.base)} r={2.6} className="fill-primary" />

            <text x={targetX + 10} y={trendY + 4} className="fill-primary font-mono" fontSize={12}>
              {formatUsd(projection.fairTarget)}
            </text>
            <text
              x={targetX + 10}
              y={trendY + 20}
              className="fill-muted-foreground font-mono"
              fontSize={9}
              letterSpacing={0.8}
            >
              tendência
            </text>

            <text
              x={targetX + 10}
              y={priceY - 8}
              className="fill-foreground font-mono"
              fontSize={12}
            >
              {formatUsd(projection.base)}
            </text>
            <text
              x={targetX + 10}
              y={priceY + 6}
              className="fill-muted-foreground font-mono"
              fontSize={9}
              letterSpacing={0.8}
            >
              alvo 05/01/27
            </text>

            {/* Chave da distância entre preço e tendência. */}
            <line
              x1={targetX + 4}
              x2={targetX + 4}
              y1={trendY}
              y2={priceY}
              className="stroke-foreground/30"
              strokeWidth={1}
            />
            <text
              x={targetX - 6}
              y={gapLabelY + 4}
              textAnchor="end"
              className="fill-muted-foreground font-mono"
              fontSize={11}
            >
              {(projection.gap + 1).toFixed(1).replace(".", ",")}×
            </text>
          </svg>
        </div>
      </div>
    </figure>
  );
}
