import { Note } from "./chapter";
import { formatPct, formatUsd, type Scenario } from "@/lib/model";

type Props = {
  list: readonly Scenario[];
  expected: number;
  spot: number;
};

/** Cenários com probabilidade declarada e valor esperado ponderado. */
export function ScenarioTable({ list, expected, spot }: Props) {
  const base = list[0]?.value ?? expected;

  return (
    <div className="mt-12">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">
          Cenários para 5 de janeiro de 2027, com probabilidade e valor
        </caption>
        <thead>
          <tr className="border-b border-border">
            <th
              scope="col"
              className="py-3 pr-4 font-mono text-[10px] font-normal uppercase tracking-[0.18em] text-muted-foreground"
            >
              cenário
            </th>
            <th
              scope="col"
              className="hidden py-3 pr-4 font-mono text-[10px] font-normal uppercase tracking-[0.18em] text-muted-foreground md:table-cell"
            >
              regra
            </th>
            <th
              scope="col"
              className="py-3 pr-4 font-mono text-[10px] font-normal uppercase tracking-[0.18em] text-muted-foreground"
            >
              probabilidade
            </th>
            <th
              scope="col"
              className="py-3 text-right font-mono text-[10px] font-normal uppercase tracking-[0.18em] text-muted-foreground"
            >
              valor
            </th>
          </tr>
        </thead>
        <tbody>
          {list.map((scenario) => {
            const isBase = scenario.id === "continuidade";
            return (
              <tr key={scenario.id} className="border-b border-border align-top">
                <th scope="row" className="py-6 pr-4 font-normal">
                  <span
                    className={
                      isBase
                        ? "block font-display text-xl text-primary"
                        : "block font-display text-xl"
                    }
                  >
                    {scenario.label}
                  </span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground md:hidden">
                    {scenario.rule}
                  </span>
                </th>
                <td className="hidden py-6 pr-4 font-mono text-[11px] leading-relaxed text-muted-foreground md:table-cell">
                  {scenario.rule}
                </td>
                <td className="py-6 pr-4">
                  <span className="font-mono text-sm tabular-nums">
                    {formatPct(scenario.probability, 0).replace("+", "")}
                  </span>
                  <span className="mt-2 block h-1 w-16 bg-muted">
                    <span
                      className={
                        isBase ? "block h-full bg-primary" : "block h-full bg-muted-foreground/50"
                      }
                      style={{ width: `${scenario.probability * 100}%` }}
                    />
                  </span>
                </td>
                <td className="py-6 text-right font-mono text-lg tabular-nums">
                  {formatUsd(scenario.value)}
                  <span className="mt-1 block font-mono text-[10px] text-muted-foreground">
                    {formatPct(scenario.value / spot - 1, 0)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th
              scope="row"
              className="py-6 pr-4 text-left font-mono text-[10px] font-normal uppercase tracking-[0.18em] text-muted-foreground"
            >
              valor esperado
            </th>
            <td className="hidden py-6 pr-4 font-mono text-[11px] text-muted-foreground md:table-cell">
              média ponderada dos três cenários
            </td>
            <td className="py-6 pr-4" />
            <td className="py-6 text-right font-mono text-2xl tabular-nums text-primary">
              {formatUsd(expected)}
            </td>
          </tr>
        </tfoot>
      </table>

      <Note>
        As probabilidades são julgamento declarado, não estimativa estatística — é a única parte do
        modelo que não sai dos dados. O valor esperado fica {formatPct(expected / base - 1, 1)}{" "}
        abaixo da mediana porque a cauda de baixa é mais longa: em escala logarítmica, perder 30% e
        ganhar 34% não são simétricos.
      </Note>
    </div>
  );
}
