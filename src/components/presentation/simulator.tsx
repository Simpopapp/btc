import { useState } from "react";

import { Kicker } from "./chapter";
import {
  REVERSION,
  SPOT,
  VOL_ANNUAL,
  formatPct,
  formatSigma,
  formatUsd,
  project,
  scenarios,
} from "@/lib/model";

const DEFAULTS = {
  spot: SPOT,
  halfLifeDays: REVERSION.halfLifeDays,
  vol: VOL_ANNUAL,
};

type ControlProps = {
  id: string;
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  current: number;
  onChange: (value: number) => void;
};

function Control({ id, label, value, min, max, step, current, onChange }: ControlProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={id}
          className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
        >
          {label}
        </label>
        <span className="font-mono text-sm tabular-nums text-foreground">{value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-none bg-muted accent-primary"
      />
    </div>
  );
}

/** Simulador: mexe nas três premissas e vê o alvo mudar. */
export function Simulator() {
  const [spot, setSpot] = useState<number>(DEFAULTS.spot);
  const [halfLifeDays, setHalfLifeDays] = useState<number>(DEFAULTS.halfLifeDays);
  const [vol, setVol] = useState<number>(DEFAULTS.vol);

  const projection = project({ spot, halfLifeDays, vol });
  const { expected } = scenarios({ spot, halfLifeDays });
  const months = (halfLifeDays / 30.44).toFixed(1).replace(".", ",");

  return (
    <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
      <div className="space-y-8">
        <Control
          id="sim-spot"
          label="preço hoje"
          value={formatUsd(spot)}
          min={20_000}
          max={120_000}
          step={500}
          current={spot}
          onChange={setSpot}
        />
        <Control
          id="sim-half-life"
          label="meia-vida da reversão"
          value={`${months} meses`}
          min={60}
          max={540}
          step={10}
          current={halfLifeDays}
          onChange={setHalfLifeDays}
        />
        <Control
          id="sim-vol"
          label="volatilidade anual"
          value={formatPct(vol, 0).replace("+", "")}
          min={0.2}
          max={0.9}
          step={0.01}
          current={vol}
          onChange={setVol}
        />
        <button
          type="button"
          onClick={() => {
            setSpot(DEFAULTS.spot);
            setHalfLifeDays(DEFAULTS.halfLifeDays);
            setVol(DEFAULTS.vol);
          }}
          className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
        >
          restaurar premissas do modelo
        </button>
      </div>

      <div className="border-t-2 border-primary pt-6">
        <Kicker className="text-primary">alvo recalculado</Kicker>
        <p aria-live="polite" className="mt-3 font-mono text-4xl tabular-nums md:text-5xl">
          {formatUsd(projection.base)}
        </p>
        <p className="mt-3 font-mono text-xs text-muted-foreground">
          faixa de 90%: {formatUsd(projection.band90[0])} — {formatUsd(projection.band90[1])}
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-border pt-6">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              desvio hoje
            </dt>
            <dd className="mt-1 font-mono text-lg tabular-nums">{formatSigma(projection.zNow)}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              fração κ
            </dt>
            <dd className="mt-1 font-mono text-lg tabular-nums">
              {formatPct(projection.kappa, 2).replace("+", "")}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              variação
            </dt>
            <dd className="mt-1 font-mono text-lg tabular-nums">{formatPct(projection.change)}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              valor esperado
            </dt>
            <dd className="mt-1 font-mono text-lg tabular-nums">{formatUsd(expected)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
