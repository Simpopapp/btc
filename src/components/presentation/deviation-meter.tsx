import { Note, Stat } from "./chapter";
import { RARITY, formatPct, formatSigma, type Projection } from "@/lib/model";

const MIN_Z = -3;
const MAX_Z = 3;
const position = (z: number) => ((z - MIN_Z) / (MAX_Z - MIN_Z)) * 100;

const TICKS = [-3, -2, -1, 0, 1, 2, 3];

/** Medidor do desvio atual frente ao corredor, em múltiplos de sigma. */
export function DeviationMeter({ projection }: { projection: Projection }) {
  const rarity = RARITY.daysBelow / RARITY.totalDays;

  return (
    <div className="mt-12">
      <div className="relative h-32 select-none" aria-hidden>
        {/* Zona rara: abaixo de −1,5σ */}
        <div
          className="absolute inset-y-6 rounded-sm border border-dashed border-destructive/40 bg-destructive/10"
          style={{ left: 0, width: `${position(-1.5)}%` }}
        />
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />

        {TICKS.map((tick) => (
          <div
            key={tick}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${position(tick)}%` }}
          >
            <span
              className={
                tick === 0 ? "block h-6 w-px bg-foreground/60" : "block h-3 w-px bg-border"
              }
            />
          </div>
        ))}

        {TICKS.map((tick) => (
          <span
            key={`label-${tick}`}
            className="absolute top-[calc(50%+1.25rem)] -translate-x-1/2 font-mono text-[10px] text-muted-foreground"
            style={{ left: `${position(tick)}%` }}
          >
            {tick === 0 ? "tendência" : `${tick > 0 ? "+" : ""}${tick}σ`}
          </span>
        ))}

        {/* Marcador do preço atual */}
        <div
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${position(projection.zNow)}%` }}
        >
          <span className="block h-14 w-px bg-primary" />
          <span className="absolute -top-1 left-1/2 block h-2.5 w-2.5 -translate-x-1/2 rotate-45 bg-primary" />
        </div>
        <span
          className="absolute top-0 -translate-x-1/2 font-mono text-xs whitespace-nowrap text-primary tabular-nums"
          style={{ left: `${position(projection.zNow)}%` }}
        >
          {formatSigma(projection.zNow)}
        </span>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-8 border-t border-border pt-6 sm:grid-cols-3">
        <Stat
          label="desvio hoje"
          value={formatSigma(projection.zNow)}
          tone="primary"
          hint="múltiplos de sigma abaixo da tendência"
        />
        <Stat
          label="raridade"
          value={formatPct(rarity, 2).replace("+", "")}
          hint={`${RARITY.daysBelow} de ${RARITY.totalDays.toLocaleString("pt-BR")} fechos diários`}
        />
        <Stat
          label="mínimo histórico"
          value={formatSigma(RARITY.minZ)}
          hint={`em ${RARITY.minZAt.split("-").reverse().join("/")}`}
        />
      </dl>

      <Note>
        O desvio é medido em relação ao corredor, não ao preço anterior. Em{" "}
        {RARITY.totalDays.toLocaleString("pt-BR")} fechos diários, apenas {RARITY.daysBelow} ficaram
        abaixo deste nível — e todos entre agosto e outubro de 2010, quando o Bitcoin valia
        centavos. Nos últimos quinze anos, nunca.
      </Note>
    </div>
  );
}
