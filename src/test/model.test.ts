import { describe, expect, it } from "vitest";

import {
  AS_OF,
  REVERSION,
  SPOT,
  TARGET_DATE,
  buildSeries,
  fairValue,
  kappa,
  monthsBelowCurrentDeviation,
  project,
  scenarios,
  zScore,
} from "@/lib/model";

describe("modelo de projeção", () => {
  it("calcula a tendência na data-alvo", () => {
    expect(Math.round(fairValue(TARGET_DATE))).toBe(147896);
  });

  it("mede o desvio atual em sigma", () => {
    expect(zScore(SPOT, AS_OF)).toBeCloseTo(-1.6583, 3);
  });

  it("aplica a meia-vida como meia-vida", () => {
    // 16 dias é 7,2% de uma meia-vida: κ deve ser 1 − 2^(−16/222,1).
    expect(kappa(16, REVERSION.halfLifeDays)).toBeCloseTo(0.04871, 4);
  });

  it("projeta o alvo para 5 de janeiro de 2027", () => {
    expect(Math.round(project().base)).toBe(48994);
  });

  it("mantém o alvo entre o preço de hoje e a tendência", () => {
    const p = project();
    expect(p.base).toBeGreaterThan(p.spot);
    expect(p.base).toBeLessThan(p.fairTarget);
    expect(p.band68[0]).toBeLessThan(p.base);
    expect(p.band68[1]).toBeGreaterThan(p.base);
  });

  it("respeita os limites ao mexer nas premissas", () => {
    // Meia-vida muito curta reverte tudo até a tendência; muito longa, nada.
    const fast = project({ halfLifeDays: 0.001 });
    const slow = project({ halfLifeDays: 1e9 });
    expect(fast.base).toBeCloseTo(fast.fairTarget, 0);
    expect(slow.base).toBeCloseTo(slow.spot, 0);
  });

  it("ordena os cenários e pondera o valor esperado", () => {
    const { list, expected } = scenarios();
    expect(list).toHaveLength(3);

    const [continuidade, alta, capitulacao] = list;
    const baseValue = continuidade?.value ?? 0;
    const altaValue = alta?.value ?? 0;
    const capitulacaoValue = capitulacao?.value ?? 0;

    expect(capitulacaoValue).toBeLessThan(baseValue);
    expect(altaValue).toBeGreaterThan(baseValue);
    expect(expected).toBeGreaterThan(capitulacaoValue);
    expect(expected).toBeLessThan(altaValue);
  });

  it("constrói a série com o corredor em volta da tendência", () => {
    const series = buildSeries();
    expect(series.length).toBeGreaterThan(190);
    for (const point of series.slice(0, 5)) {
      expect(point.lower).toBeLessThan(point.trend);
      expect(point.upper).toBeGreaterThan(point.trend);
    }
  });

  it("conta quantos meses ficaram abaixo do desvio atual", () => {
    const { below, total } = monthsBelowCurrentDeviation();
    expect(total).toBe(197);
    expect(below).toBe(2);
  });
});
