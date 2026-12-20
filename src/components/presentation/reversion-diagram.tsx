import { Note } from "./chapter";
import { REVERSION, formatSigma, type Projection } from "@/lib/model";

const W = 1000;
const H = 300;
const PAD = { top: 24, right: 16, bottom: 40, left: 52 };
const INNER_W = W - PAD.left - PAD.right;
const INNER_H = H - PAD.top - PAD.bottom;
const MAX_MONTHS = 24;

/** Caminho do desvio ao longo do tempo: z(t) = z₀ · 2^(−t/H). */
export function ReversionDiagram({ projection }: { projection: Projection }) {
  const z0 = projection.zNow;
  const halfLife = REVERSION.halfLifeMonths;
  const horizonMonths = projection.horizonDays / 30.44;

  // Arredondado para que SSR e cliente produzam atributos idênticos.
  const round = (value: number) => Math.round(value * 100) / 100;
  const x = (months: number) => round(PAD.left + (months / MAX_MONTHS) * INNER_W);
  const y = (z: number) => round(PAD.top + (1 - (z + Math.abs(z0)) / Math.abs(z0)) * INNER_H);

  const points: string[] = [];
  for (let m = 0; m <= MAX_MONTHS; m += 0.25) {
    const z = z0 * 2 ** (-m / halfLife);
    points.push(`${m === 0 ? "M" : "L"}${x(m).toFixed(2)},${y(z).toFixed(2)}`);
  }

  const zAtHorizon = z0 * 2 ** (-horizonMonths / halfLife);
  const zAtHalf = z0 / 2;

  return (
    <div className="mt-12">
      <div className="overflow-x-auto">
        <div className="min-w-[680px]">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-labelledby="reversion-title reversion-desc"
            className="block h-auto w-full"
          >
            <title id="reversion-title">Velocidade de reversão do desvio</title>
            <desc id="reversion-desc">
              O desvio atual de {formatSigma(z0)} cai pela metade a cada {halfLife} meses. Em{" "}
              {projection.horizonDays} dias ele chega a {formatSigma(zAtHorizon)}: quase nada do
              caminho.
            </desc>

            {[0, -0.5, -1, -1.5].map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={W - PAD.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  className="stroke-border"
                  strokeDasharray="1 5"
                />
                <text
                  x={PAD.left - 8}
                  y={y(tick) + 4}
                  textAnchor="end"
                  className="fill-muted-foreground font-mono"
                  fontSize={11}
                >
                  {tick === 0 ? "0" : `${tick.toFixed(1).replace(".", ",")}σ`}
                </text>
              </g>
            ))}

            {[0, 6, 12, 18, 24].map((month) => (
              <g key={month}>
                <line
                  x1={x(month)}
                  x2={x(month)}
                  y1={PAD.top + INNER_H}
                  y2={PAD.top + INNER_H + 5}
                  className="stroke-border"
                />
                <text
                  x={x(month)}
                  y={PAD.top + INNER_H + 20}
                  textAnchor="middle"
                  className="fill-muted-foreground font-mono"
                  fontSize={11}
                >
                  {month === 0 ? "hoje" : `${month} m`}
                </text>
              </g>
            ))}

            <path d={points.join(" ")} fill="none" className="stroke-primary" strokeWidth={2} />

            {/* Meia-vida */}
            <line
              x1={x(halfLife)}
              x2={x(halfLife)}
              y1={y(z0)}
              y2={y(zAtHalf)}
              className="stroke-chart-2"
              strokeDasharray="3 4"
              strokeWidth={1}
            />
            <circle cx={x(halfLife)} cy={y(zAtHalf)} r={3.5} className="fill-chart-2" />
            <text
              x={x(halfLife) + 8}
              y={y(zAtHalf) + 4}
              className="fill-chart-2 font-mono"
              fontSize={11}
            >
              metade do caminho · {String(halfLife).replace(".", ",")} meses
            </text>

            {/* Horizonte da projeção */}
            <line
              x1={x(horizonMonths)}
              x2={x(horizonMonths)}
              y1={y(z0)}
              y2={y(zAtHorizon)}
              className="stroke-foreground/40"
              strokeWidth={1}
            />
            <circle cx={x(horizonMonths)} cy={y(zAtHorizon)} r={3} className="fill-foreground" />
            <text
              x={x(horizonMonths) + 8}
              y={y(zAtHorizon) - 10}
              className="fill-foreground font-mono"
              fontSize={11}
            >
              16 dias
            </text>
          </svg>
        </div>
      </div>

      <Note>
        Em 16 dias o desvio cai de {formatSigma(z0)} para {formatSigma(zAtHorizon)}. Metade do
        caminho levaria {String(halfLife).replace(".", ",")} meses. É essa lentidão — e não uma
        opinião sobre o futuro — que mantém o número perto do preço de hoje.
      </Note>
    </div>
  );
}
