import { Kicker } from "./chapter";
import { REVERSION, formatPct, formatUsd, type Projection } from "@/lib/model";

type Row = {
  step: string;
  label: string;
  value: string;
  width: number;
  tone?: "primary" | "quiet";
  note: string;
};

/** Decomposição do cálculo em cinco linhas — do preço de hoje ao alvo. */
export function ProjectionWaterfall({ projection }: { projection: Projection }) {
  const scale = projection.fairTarget;

  const rows: Row[] = [
    {
      step: "1",
      label: "Preço de hoje",
      value: formatUsd(projection.spot),
      width: (projection.spot / scale) * 100,
      note: `snapshot de ${projection.asOf.split("-").reverse().join("/")}`,
    },
    {
      step: "2",
      label: "Tendência na data-alvo",
      value: formatUsd(projection.fairTarget),
      width: 100,
      tone: "quiet",
      note: "corredor de potência aplicado a 05/01/2027",
    },
    {
      step: "3",
      label: "Distância até a tendência",
      value: `${(projection.gap + 1).toFixed(2).replace(".", ",")}×`,
      width: 100,
      tone: "quiet",
      note: `o preço precisaria subir ${formatPct(projection.gap, 0)} para tocar o corredor`,
    },
    {
      step: "4",
      label: "Fração que fecha em 16 dias",
      value: formatPct(projection.kappa, 2).replace("+", ""),
      width: projection.kappa * 100,
      note: `meia-vida de ${String(REVERSION.halfLifeMonths).replace(".", ",")} meses`,
    },
    {
      step: "5",
      label: "Alvo em 5 de janeiro de 2027",
      value: formatUsd(projection.base),
      width: (projection.base / scale) * 100,
      tone: "primary",
      note: `${formatPct(projection.change)} sobre o preço de hoje`,
    },
  ];

  return (
    <ol className="mt-12">
      {rows.map((row) => {
        const final = row.tone === "primary";
        return (
          <li
            key={row.step}
            className={
              final
                ? "grid grid-cols-[1.5rem_1fr] gap-x-4 gap-y-3 border-t-2 border-primary pt-6 pb-2 md:grid-cols-[1.5rem_1fr_10rem]"
                : "grid grid-cols-[1.5rem_1fr] gap-x-4 gap-y-3 border-t border-border py-6 md:grid-cols-[1.5rem_1fr_10rem]"
            }
          >
            <span
              className={
                final ? "font-mono text-xs text-primary" : "font-mono text-xs text-muted-foreground"
              }
            >
              {row.step}
            </span>
            <div className="min-w-0">
              <Kicker className={final ? "text-primary" : undefined}>{row.label}</Kicker>
              <div className="mt-3 h-1 w-full overflow-hidden bg-muted">
                <div
                  className={
                    final
                      ? "h-full bg-primary"
                      : row.tone === "quiet"
                        ? "h-full bg-muted-foreground/40"
                        : "h-full bg-chart-2/70"
                  }
                  style={{ width: `${Math.min(100, Math.max(1.5, row.width))}%` }}
                />
              </div>
              <p className="mt-2 font-mono text-[10px] text-muted-foreground">{row.note}</p>
            </div>
            <span
              className={
                final
                  ? "col-start-2 font-mono text-3xl tabular-nums text-primary md:col-start-3 md:text-right"
                  : "col-start-2 font-mono text-lg tabular-nums md:col-start-3 md:text-right"
              }
            >
              {row.value}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
