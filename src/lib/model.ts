// Modelo de projeção do Bitcoin para 5 de janeiro de 2027.
// Toda a matemática da apresentação vive aqui: as telas apenas formatam o
// resultado destas funções, para que exista uma única fonte de verdade.

import { ALL_TIME_HIGH, MONTHLY_CLOSES, SPOT_SNAPSHOT } from "@/data/btc-series";

const DAY_MS = 86_400_000;
const GENESIS_MS = Date.parse("2009-01-03T00:00:00Z");

/** Data que o planejamento pede. */
export const TARGET_DATE = "2027-01-05";
/** Data de referência do snapshot de preço. */
export const AS_OF = "2026-12-20";
/** Instante exato da coleta do spot. */
export const SPOT_AT = SPOT_SNAPSHOT.at;
export const SPOT = SPOT_SNAPSHOT.price;

export type TrendParams = {
  readonly a: number;
  readonly b: number;
  readonly sigma: number;
};

/**
 * Corredor de potência ajustado por OLS sobre 1.490 fechos diários
 * (2010-08-18 → 2026-12-08): log10 P = a + b · log10(dias desde o gênese).
 */
export const TREND: TrendParams & {
  readonly r2: number;
  readonly n: number;
  readonly from: string;
  readonly to: string;
} = {
  a: -16.159236,
  b: 5.586539,
  sigma: 0.3006,
  r2: 0.96015,
  n: 1490,
  from: "2010-08-18",
  to: "2026-12-08",
};

/** Mesmo ajuste restrito a 2014+, exibido como checagem de robustez. */
export const TREND_MODERN: TrendParams & { readonly r2: number } = {
  a: -15.122065,
  b: 5.299508,
  sigma: 0.2643,
  r2: 0.90528,
};

/** AR(1) na série mensal do desvio: φ = 0,9094 → meia-vida de 222,1 dias. */
export const REVERSION = {
  phi: 0.9094,
  halfLifeMonths: 7.3,
  halfLifeDays: 222.1,
} as const;

/** Volatilidade realizada dos últimos 365 dias, anualizada. */
export const VOL_ANNUAL = 0.492;

/** Raridade do nível atual, medida no dataset completo na coleta. */
export const RARITY = {
  daysBelow: 15,
  totalDays: 1490,
  minZ: -2.46,
  minZAt: "2010-10-05",
  /** Todos os 15 dias abaixo do nível atual estão entre ago/2010 e out/2010. */
  lastBelowAt: "2010-10-21",
} as const;

export const MARKET = {
  ath: ALL_TIME_HIGH.price,
  athAt: ALL_TIME_HIGH.at,
  high52w: 95334,
  high52wAt: "2026-01-14",
  low52w: 47490,
  low52wAt: "2026-12-08",
  avg52w: 73475,
  lastHalving: "2024-04-20",
  nextHalving: "2028-04-20",
  halvings: [
    { date: "2012-11-28", price: 13, peak: 1134, multiple: 87 },
    { date: "2016-07-09", price: 663, peak: 18912, multiple: 28 },
    { date: "2020-05-11", price: 9822, peak: 63554, multiple: 6.5 },
    { date: "2024-04-20", price: 61281, peak: 123519, multiple: 2 },
  ],
} as const;

/** Dias inteiros entre duas datas ISO (arredonda para o dia UTC). */
export function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((Date.parse(toISO) - Date.parse(fromISO)) / DAY_MS);
}

/** Dias desde o bloco gênese. */
export function daysSinceGenesis(iso: string): number {
  return (Date.parse(iso) - GENESIS_MS) / DAY_MS;
}

/** Valor de tendência (mediana do corredor) para uma data. */
export function fairValue(iso: string, trend: TrendParams = TREND): number {
  return 10 ** (trend.a + trend.b * Math.log10(daysSinceGenesis(iso)));
}

/** Desvio do preço frente à tendência, em múltiplos de sigma. */
export function zScore(price: number, iso: string, trend: TrendParams = TREND): number {
  return Math.log10(price / fairValue(iso, trend)) / trend.sigma;
}

/**
 * Fração do desvio que se fecha no horizonte, pelo decaimento do AR(1).
 * z(t) = z₀ · 2^(−t/H), logo κ = 1 − 2^(−Δt/H). H é meia-vida, não
 * constante de tempo.
 */
export function kappa(horizonDays: number, halfLifeDays: number): number {
  return 1 - 2 ** (-horizonDays / halfLifeDays);
}

export type Projection = {
  spot: number;
  asOf: string;
  target: string;
  horizonDays: number;
  fairNow: number;
  fairTarget: number;
  zNow: number;
  kappa: number;
  base: number;
  change: number;
  horizonSigma: number;
  band68: readonly [number, number];
  band90: readonly [number, number];
  band95: readonly [number, number];
  gap: number;
};

export type ProjectionInput = {
  spot?: number;
  asOf?: string;
  target?: string;
  halfLifeDays?: number;
  vol?: number;
  trend?: TrendParams;
};

/**
 * Projeção central: parte do spot, aplica a fração κ do caminho até a
 * tendência na data-alvo e deriva a faixa de incerteza da volatilidade.
 */
export function project(input: ProjectionInput = {}): Projection {
  const {
    spot = SPOT,
    asOf = AS_OF,
    target = TARGET_DATE,
    halfLifeDays = REVERSION.halfLifeDays,
    vol = VOL_ANNUAL,
    trend = TREND,
  } = input;

  const horizonDays = daysBetween(asOf, target);
  const fairNow = fairValue(asOf, trend);
  const fairTarget = fairValue(target, trend);
  const k = kappa(horizonDays, halfLifeDays);
  const base = 10 ** (Math.log10(spot) + k * (Math.log10(fairTarget) - Math.log10(spot)));
  const horizonSigma = vol * Math.sqrt(horizonDays / 365);

  const band = (m: number) =>
    [base * Math.exp(-m * horizonSigma), base * Math.exp(m * horizonSigma)] as const;

  return {
    spot,
    asOf,
    target,
    horizonDays,
    fairNow,
    fairTarget,
    zNow: zScore(spot, asOf, trend),
    kappa: k,
    base,
    change: base / spot - 1,
    horizonSigma,
    band68: band(1),
    band90: band(1.645),
    band95: band(2),
    gap: fairTarget / spot - 1,
  };
}

export type Scenario = {
  id: "continuidade" | "alta" | "capitulacao";
  label: string;
  probability: number;
  rule: string;
  value: number;
};

/**
 * Três regimes com probabilidades declaradas como julgamento (não estimadas
 * dos dados). O valor esperado é a média ponderada.
 */
export function scenarios(input: ProjectionInput = {}): {
  list: readonly Scenario[];
  expected: number;
} {
  const {
    spot = SPOT,
    target = TARGET_DATE,
    halfLifeDays = REVERSION.halfLifeDays,
    trend = TREND,
  } = input;
  const horizonDays = daysBetween(AS_OF, target);
  const fairTarget = fairValue(target, trend);
  const base = project({ spot, target, halfLifeDays, trend }).base;

  const bull = 10 ** (Math.log10(spot) + 0.3 * (Math.log10(fairTarget) - Math.log10(spot)));
  const bear = fairTarget * 10 ** (-2.2 * trend.sigma);

  const list: Scenario[] = [
    {
      id: "continuidade",
      label: "Continuidade",
      probability: 0.55,
      rule: `reversão calibrada (κ = ${(kappa(horizonDays, halfLifeDays) * 100).toFixed(2)}%)`,
      value: base,
    },
    {
      id: "alta",
      label: "Ruptura de alta",
      probability: 0.2,
      rule: "κ = 30% — o corredor reafirma rápido",
      value: bull,
    },
    {
      id: "capitulacao",
      label: "Capitulação",
      probability: 0.25,
      rule: "desvio vai a −2,2σ",
      value: bear,
    },
  ];

  const expected = list.reduce((sum, s) => sum + s.probability * s.value, 0);
  return { list, expected };
}

export type SeriesPoint = {
  t: number;
  price: number;
  trend: number;
  upper: number;
  lower: number;
};

/** Série mensal enriquecida com o corredor ±1σ, para o gráfico. */
export function buildSeries(trend: TrendParams = TREND): SeriesPoint[] {
  return MONTHLY_CLOSES.map(([t, price]) => {
    const iso = new Date(t).toISOString();
    const f = fairValue(iso, trend);
    return {
      t,
      price,
      trend: f,
      upper: f * 10 ** trend.sigma,
      lower: f * 10 ** -trend.sigma,
    };
  });
}

/** Quantos meses da série fecharam com desvio menor ou igual ao atual. */
export function monthsBelowCurrentDeviation(): { below: number; total: number } {
  const current = zScore(SPOT, AS_OF);
  let below = 0;
  for (const [t, price] of MONTHLY_CLOSES) {
    if (zScore(price, new Date(t).toISOString()) <= current) below += 1;
  }
  return { below, total: MONTHLY_CLOSES.length };
}

const usd = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** US$ 48.994 */
export function formatUsd(value: number): string {
  return usd.format(value).replace(/\u00a0/g, " ");
}

/** US$ 0,06 — para valores pequenos da série histórica. */
export function formatUsdPrecise(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 1 ? 2 : 0,
  })
    .format(value)
    .replace(/\u00a0/g, " ");
}

/** +5,8% */
export function formatPct(value: number, digits = 1): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "percent",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    signDisplay: "exceptZero",
  }).format(value);
}

/** −1,66σ */
export function formatSigma(value: number): string {
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(value)}σ`;
}

/** 5 de janeiro de 2027 */
export function formatDateLong(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
