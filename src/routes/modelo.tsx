import { createFileRoute, Link } from "@tanstack/react-router";

import { Kicker, Note } from "@/components/presentation/chapter";
import { SiteFooter } from "@/components/presentation/site-footer";
import { TopBar } from "@/components/presentation/top-bar";
import {
  AS_OF,
  RARITY,
  REVERSION,
  SPOT_AT,
  TARGET_DATE,
  TREND,
  TREND_MODERN,
  VOL_ANNUAL,
  fairValue,
  formatDateLong,
  formatPct,
  formatSigma,
  formatUsd,
  kappa,
  project,
  scenarios,
} from "@/lib/model";

const projection = project();
const { list, expected } = scenarios();
const modernTarget = fairValue(TARGET_DATE, TREND_MODERN);

export const Route = createFileRoute("/modelo")({
  head: () => ({
    meta: [
      { title: "Metodologia — a conta por trás da projeção do Bitcoin" },
      {
        name: "description",
        content:
          "As três camadas do modelo, os parâmetros do ajuste, as fontes de dados e os limites declarados da projeção de Bitcoin para 5 de janeiro de 2027.",
      },
      { property: "og:title", content: "Metodologia — a conta por trás da projeção do Bitcoin" },
      {
        property: "og:description",
        content:
          "Fórmulas, parâmetros, ajuste alternativo, fontes e o que o modelo explicitamente não faz.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Method,
});

function Section({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-t border-border py-14 md:py-20">
      <div className="grid grid-cols-1 gap-x-14 gap-y-6 md:grid-cols-[5rem_1fr]">
        <span className="font-mono text-xs tracking-[0.22em] text-primary">{index}</span>
        <div className="min-w-0">
          <h2 className="font-display text-2xl leading-tight md:text-3xl">{title}</h2>
          <div className="mt-6 space-y-6 text-[0.9375rem] leading-relaxed text-muted-foreground">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

function Formula({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto border border-border bg-card p-5 font-mono text-xs leading-relaxed text-foreground md:text-sm">
      {children}
    </pre>
  );
}

function Method() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar />
      <main className="mx-auto max-w-[900px] px-6 pt-16 pb-8 md:px-10 md:pt-24">
        <Kicker className="text-primary">documento técnico</Kicker>
        <h1 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.02em] text-balance md:text-6xl">
          Como o número de {formatUsd(projection.base)} foi produzido.
        </h1>
        <p className="mt-6 max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
          Três camadas, quatro parâmetros ajustados e uma decisão sobre o que o modelo não tenta
          explicar. Tudo abaixo é reproduzível a partir do dataset versionado no repositório.
        </p>
        <Link
          to="/"
          className="mt-8 inline-block font-mono text-[10px] uppercase tracking-[0.18em] text-primary underline decoration-primary/40 underline-offset-4"
        >
          voltar à apresentação
        </Link>

        <Section id="dados" index="01" title="Dados">
          <p>
            Três séries públicas foram coletadas em {formatDateLong(AS_OF)} (spot às{" "}
            {SPOT_AT.slice(11, 16)} UTC). O ajuste do corredor usa a série completa da
            blockchain.info: 1.490 fechos diários com preço positivo, de 18/08/2010 a 08/12/2026. A
            volatilidade e os extremos de 52 semanas vêm da janela diária de 365 dias da CoinGecko.
            O preço de referência é {formatUsd(projection.spot)}.
          </p>
          <p>
            O plano público da CoinGecko recusa janelas maiores que 365 dias, por isso a série longa
            vem de outra fonte. As duas concordam na ordem de grandeza do preço corrente —
            divergências de fechamento entre provedores são absorvidas pelo σ do ajuste, que é de
            0,30 em log10.
          </p>
        </Section>

        <Section id="corredor" index="02" title="Camada 1 — o corredor de potência">
          <Formula>{`log10 P(t) = a + b · log10 d(t)      d(t) = dias desde 03/01/2009`}</Formula>
          <p>Ajuste por mínimos quadrados ordinários sobre os 1.490 fechos diários. O resultado:</p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["parâmetro", "valor", "leitura"].map((head) => (
                    <th
                      key={head}
                      scope="col"
                      className="py-2 pr-4 font-mono text-[10px] font-normal uppercase tracking-[0.16em] text-muted-foreground"
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-mono text-xs tabular-nums">
                {[
                  [
                    "a (intercepto)",
                    TREND.a.toFixed(6).replace(".", ","),
                    "calibração vertical do corredor",
                  ],
                  [
                    "b (expoente)",
                    TREND.b.toFixed(6).replace(".", ","),
                    "2^5,59 ≈ 48 por duplicação de tempo",
                  ],
                  ["R²", TREND.r2.toFixed(5).replace(".", ","), "aderência do ajuste"],
                  [
                    "σ dos resíduos",
                    TREND.sigma.toFixed(4).replace(".", ","),
                    "desvio-padrão em log10",
                  ],
                  ["n", TREND.n.toLocaleString("pt-BR"), "fechos diários"],
                ].map(([param, value, read]) => (
                  <tr key={param} className="border-b border-border">
                    <td className="py-3 pr-4 text-foreground">{param}</td>
                    <td className="py-3 pr-4">{value}</td>
                    <td className="py-3 font-sans text-muted-foreground">{read}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Aplicado a 5 de janeiro de 2027, o corredor vale{" "}
            <strong className="font-normal text-foreground">
              {formatUsd(projection.fairTarget)}
            </strong>
            . Restringindo o ajuste à era moderna (2014 em diante), com a={" "}
            {TREND_MODERN.a.toFixed(4).replace(".", ",")} e b={" "}
            {TREND_MODERN.b.toFixed(4).replace(".", ",")}, o valor cai para{" "}
            {formatUsd(modernTarget)} — 13% abaixo. O documento usa o ajuste de série completa e
            mostra o outro como checagem de sensibilidade.
          </p>
        </Section>

        <Section id="desvio" index="03" title="Camada 2 — o desvio">
          <Formula>{`z(t) = log10( P(t) / F(t) ) / σ`}</Formula>
          <p>
            Com P = {formatUsd(projection.spot)} e F = {formatUsd(projection.fairNow)}, z ={" "}
            {formatSigma(projection.zNow)}. Nos {RARITY.totalDays.toLocaleString("pt-BR")} fechos
            diários do dataset, apenas {RARITY.daysBelow} ficaram abaixo desse nível — todos entre
            agosto e outubro de 2010. O mínimo histórico foi {formatSigma(RARITY.minZ)}, em{" "}
            {RARITY.minZAt.split("-").reverse().join("/")}.
          </p>
        </Section>

        <Section id="reversao" index="04" title="Camada 3 — a velocidade de reversão">
          <Formula>{`z_{t+1} = φ · z_t + ε        φ = ${String(REVERSION.phi).replace(".", ",")}\nH = −ln2 / ln φ = ${String(REVERSION.halfLifeMonths).replace(".", ",")} meses = ${String(REVERSION.halfLifeDays).replace(".", ",")} dias`}</Formula>
          <p>
            O ajuste é feito na série <em>mensal</em> do desvio (197 pontos), para que o ruído
            diário não domine o coeficiente. A meia-vida resultante é de{" "}
            {String(REVERSION.halfLifeMonths).replace(".", ",")} meses.
          </p>
          <Formula>{`κ = 1 − 2^(−Δt / H) = 1 − 2^(−16 / ${String(REVERSION.halfLifeDays).replace(".", ",")}) = ${formatPct(projection.kappa, 4).replace("+", "")}`}</Formula>
          <p>
            O expoente é 2 e não <em>e</em> porque H é meia-vida, não constante de tempo. Usar{" "}
            <code className="font-mono text-xs">1 − e^(−Δt/H)</code> infla κ em ln2 — um erro fácil
            de cometer e que mudaria o alvo de {formatUsd(projection.base)} para cerca de{" "}
            {formatUsd(
              projection.spot *
                (projection.fairTarget / projection.spot) **
                  (1 - Math.exp(-projection.horizonDays / REVERSION.halfLifeDays)),
            )}
            .
          </p>
        </Section>

        <Section id="incerteza" index="05" title="Incerteza">
          <Formula>{`σ_h = ${String(VOL_ANNUAL).replace(".", ",")} · sqrt(${projection.horizonDays} / 365) = ${projection.horizonSigma.toFixed(4).replace(".", ",")}`}</Formula>
          <p>
            A volatilidade realizada dos últimos 365 dias foi de{" "}
            {formatPct(VOL_ANNUAL, 1).replace("+", "")} ao ano. No horizonte de{" "}
            {projection.horizonDays} dias, isso dá{" "}
            {formatPct(projection.horizonSigma, 1).replace("+", "")} de desvio. As bandas são
            multiplicativas — log-normais, portanto assimétricas:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["cobertura", "múltiplo", "faixa"].map((head) => (
                    <th
                      key={head}
                      scope="col"
                      className="py-2 pr-4 font-mono text-[10px] font-normal uppercase tracking-[0.16em] text-muted-foreground"
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-mono text-xs tabular-nums">
                {[
                  [
                    "68%",
                    "±1,000σ",
                    `${formatUsd(projection.band68[0])} — ${formatUsd(projection.band68[1])}`,
                  ],
                  [
                    "90%",
                    "±1,645σ",
                    `${formatUsd(projection.band90[0])} — ${formatUsd(projection.band90[1])}`,
                  ],
                  [
                    "95%",
                    "±2,000σ",
                    `${formatUsd(projection.band95[0])} — ${formatUsd(projection.band95[1])}`,
                  ],
                ].map(([coverage, multiple, range]) => (
                  <tr key={coverage} className="border-b border-border">
                    <td className="py-3 pr-4 text-foreground">{coverage}</td>
                    <td className="py-3 pr-4">{multiple}</td>
                    <td className="py-3">{range}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="cenarios" index="06" title="Cenários">
          <p>
            As probabilidades (55% / 20% / 25%) são julgamento declarado, não estimativa estatística
            — é a única parte do método que não sai dos dados. O valor esperado ponderado é{" "}
            {formatUsd(expected)}.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["cenário", "prob.", "regra", "valor"].map((head) => (
                    <th
                      key={head}
                      scope="col"
                      className="py-2 pr-4 font-mono text-[10px] font-normal uppercase tracking-[0.16em] text-muted-foreground"
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-mono text-xs tabular-nums">
                {list.map((scenario) => (
                  <tr key={scenario.id} className="border-b border-border">
                    <td className="py-3 pr-4 font-sans text-foreground">{scenario.label}</td>
                    <td className="py-3 pr-4">
                      {formatPct(scenario.probability, 0).replace("+", "")}
                    </td>
                    <td className="py-3 pr-4 font-sans text-muted-foreground">{scenario.rule}</td>
                    <td className="py-3">{formatUsd(scenario.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            A ruptura de alta usa κ = 0,30 — cerca de seis vezes a velocidade calibrada, compatível
            com um evento que force reprecificação rápida. A capitulação usa z = −2,2σ, um pouco
            abaixo do mínimo histórico de {formatSigma(RARITY.minZ)}.
          </p>
        </Section>

        <Section id="limites" index="07" title="O que o modelo não faz">
          <ul className="list-none space-y-3">
            {[
              "Não usa fluxo de ETF, juros, liquidez global ou regulação como variáveis — não há série pública confiável no dataset disponível. Esses fatores aparecem apenas como riscos qualitativos.",
              "Não prevê o fechamento de nenhuma bolsa específica. O alvo é o preço de mercado agregado.",
              "Não usa o ciclo de halving como entrada numérica. O ciclo aparece como contexto, e os múltiplos halving→pico são monotonicamente decrescentes (87×, 28×, 6,5×, 2×), o que desaconselha extrapolação.",
              "Não modela saltos. Um evento idiossincrático — falha de custódia, proibição em mercado grande — não está na distribuição e é exatamente o que produz os 5% fora da faixa de 90%.",
              "Não é recomendação de investimento. É um exercício de decomposição de preço com premissas explícitas.",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden className="mt-2 h-px w-4 shrink-0 bg-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="reproducao" index="08" title="Reprodução">
          <p>
            A matemática vive em{" "}
            <code className="font-mono text-xs text-foreground">src/lib/model.ts</code> e o dataset
            em <code className="font-mono text-xs text-foreground">src/data/btc-series.ts</code>.
            Para atualizar a projeção com um preço novo, basta trocar o snapshot — todas as telas
            derivam dele.
          </p>
          <Formula>{`const p = project();\np.base        // ${formatUsd(projection.base)}\np.fairTarget  // ${formatUsd(projection.fairTarget)}\np.zNow        // ${formatSigma(projection.zNow)}\np.kappa       // ${formatPct(projection.kappa, 4).replace("+", "")}\np.band90      // ${formatUsd(projection.band90[0])} — ${formatUsd(projection.band90[1])}`}</Formula>
          <Note>
            O teste de unidade do modelo trava os quatro valores-âncora acima: qualquer mudança de
            constante que mova o alvo em mais de um dólar quebra a suíte antes de chegar ao preview.
          </Note>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
