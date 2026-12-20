import { createFileRoute } from "@tanstack/react-router";

import { Chapter, Kicker, Note, Stat } from "@/components/presentation/chapter";
import { CorridorChart } from "@/components/presentation/corridor-chart";
import { DeviationMeter } from "@/components/presentation/deviation-meter";
import { Hero } from "@/components/presentation/hero";
import { ProjectionWaterfall } from "@/components/presentation/projection-waterfall";
import { ReversionDiagram } from "@/components/presentation/reversion-diagram";
import { RiskList } from "@/components/presentation/risk-list";
import { ScenarioTable } from "@/components/presentation/scenario-table";
import { Simulator } from "@/components/presentation/simulator";
import { SiteFooter } from "@/components/presentation/site-footer";
import { TopBar } from "@/components/presentation/top-bar";
import {
  MARKET,
  REVERSION,
  TREND,
  buildSeries,
  formatPct,
  formatSigma,
  formatUsd,
  project,
  scenarios,
} from "@/lib/model";

const projection = project();
const { list, expected } = scenarios();
const series = buildSeries();

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bitcoin em 5 de janeiro de 2027 — a conta por trás do número" },
      {
        name: "description",
        content:
          "Projeção de US$ 48.994 para o Bitcoin em 05/01/2027, derivada de três camadas: corredor de potência, desvio atual de −1,66σ e meia-vida de reversão de 222 dias.",
      },
      {
        property: "og:title",
        content: "Bitcoin em 5 de janeiro de 2027 — a conta por trás do número",
      },
      {
        property: "og:description",
        content:
          "A tendência diz US$ 148 mil. Dezesseis dias dizem US$ 49 mil. A diferença entre os dois números é o assunto.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Presentation,
});

function Presentation() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar />
      <main>
        <Hero />

        <Chapter
          number="01"
          kicker="a pergunta"
          title="Prever preço é fácil. Prever preço numa data é outra coisa."
          lede="Qualquer número arredondado serve para “o Bitcoin vai subir”. Uma data específica elimina a fuga: ou o preço está lá naquele dia, ou não está. É por isso que 5 de janeiro de 2027 vale mais como pergunta do que como resposta — ela obriga o método a se comprometer com um prazo."
        >
          <div className="mt-12 grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-2">
            <div className="bg-background p-6 md:p-8">
              <Kicker>pergunta de longo prazo</Kicker>
              <p className="mt-4 font-display text-xl leading-snug">
                “Qual é o valor justo do Bitcoin?”
              </p>
              <p className="mt-6 font-mono text-3xl tabular-nums text-primary">
                {formatUsd(projection.fairTarget)}
              </p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                tendência em 05/01/2027
              </p>
            </div>
            <div className="bg-background p-6 md:p-8">
              <Kicker>pergunta de 16 dias</Kicker>
              <p className="mt-4 font-display text-xl leading-snug">
                “Quanto vale em 5 de janeiro de 2027?”
              </p>
              <p className="mt-6 font-mono text-3xl tabular-nums text-primary">
                {formatUsd(projection.base)}
              </p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                mediana do modelo na data
              </p>
            </div>
          </div>
          <Note>
            A mesma base de dados responde às duas perguntas, e as respostas diferem por um fator de
            três. Confundir as duas é o erro mais comum em projeção de cripto: usar a tendência para
            responder sobre um prazo curto, ou julgar a tendência pelo preço de uma terça-feira.
          </Note>
        </Chapter>

        <Chapter
          id="corredor"
          number="02"
          kicker="o corredor"
          title="Desde 2010, o preço obedece a uma reta — em escala dupla logarítmica."
          lede="Regredindo o logaritmo do preço contra o logaritmo do tempo desde o bloco gênese, 1.490 fechos diários se alinham com R² de 0,96. O expoente é 5,59: cada duplicação do tempo desde 2009 multiplica o preço por cerca de 48."
        >
          <div className="mt-10 grid grid-cols-2 gap-8 border-t border-border pt-8 lg:grid-cols-4">
            <Stat label="expoente b" value="5,59" hint="elasticidade preço-tempo" />
            <Stat
              label="R² do ajuste"
              value={TREND.r2.toFixed(3).replace(".", ",")}
              hint="sobre 1.490 observações"
            />
            <Stat
              label="sigma dos resíduos"
              value={TREND.sigma.toFixed(4).replace(".", ",")}
              hint="em log10 do preço"
            />
            <Stat
              label="tendência hoje"
              value={formatUsd(projection.fairNow)}
              tone="primary"
              hint="mediana do corredor"
            />
          </div>
          <CorridorChart series={series} projection={projection} />
          <Note>
            Cada faixa horizontal é uma década de preço — a distância entre US$ 100 e US$ 1.000 é a
            mesma que entre US$ 1.000 e US$ 10.000. A faixa sombreada é o corredor de ±1σ. A linha
            de preço não segue a tendência: ela oscila em torno dela, e o tamanho dessa oscilação é
            o que medimos a seguir.
          </Note>
        </Chapter>

        <Chapter
          number="03"
          kicker="o desvio"
          title={`Hoje o preço está ${formatSigma(projection.zNow)} abaixo do corredor.`}
          lede={`Queda de ${formatPct(projection.spot / MARKET.ath - 1, 1)} desde a máxima de 6 de outubro de 2025. Na linguagem do modelo, isso é um desvio de ${formatSigma(projection.zNow)} — um nível que só apareceu nos primeiros meses de 2010, quando o Bitcoin valia centavos.`}
        >
          <DeviationMeter projection={projection} />
        </Chapter>

        <Chapter
          number="04"
          kicker="a reversão"
          title="O desvio não é ruído: ele persiste, e volta devagar."
          lede={`Um AR(1) na série mensal do desvio dá φ = ${String(REVERSION.phi).replace(".", ",")} — meia-vida de ${String(REVERSION.halfLifeMonths).replace(".", ",")} meses. Em 16 dias, o desvio cai apenas de ${formatSigma(projection.zNow)} para ${formatSigma(projection.zNow * 2 ** (-projection.horizonDays / REVERSION.halfLifeDays))}.`}
        >
          <ReversionDiagram projection={projection} />
        </Chapter>

        <Chapter
          number="05"
          kicker="a conta"
          title="Cinco linhas entre o preço de hoje e o número da capa."
          lede="Não há otimismo nesta etapa, só aritmética: o preço de hoje, a tendência na data, a distância entre os dois e a fração dessa distância que o tempo permite fechar."
        >
          <ProjectionWaterfall projection={projection} />
          <div className="mt-10 border border-border bg-card p-6">
            <Kicker>a fórmula inteira</Kicker>
            <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed text-foreground md:text-sm">
              {`κ = 1 − 2^(−16 / 222,1) = 0,0487\nP(T) = P(0) · (F(T) / P(0))^κ\n     = 46.299 · (147.896 / 46.299)^0,0487\n     = ${formatUsd(projection.base)}`}
            </pre>
          </div>
          <Note>
            Trocando κ por 1 — isto é, assumindo que o preço toca a tendência em dezesseis dias — o
            resultado seria {formatUsd(projection.fairTarget)}. Trocando κ por 0, o resultado seria
            o preço de hoje. O número da capa é tudo o que está entre esses dois extremos.
          </Note>
        </Chapter>

        <Chapter
          number="06"
          kicker="cenários"
          title="Um número é uma promessa. Uma distribuição é um método."
          lede="Três regimes, com probabilidades declaradas, cobrem o que o modelo central não cobre: a possibilidade de o corredor reafirmar de uma vez, e a possibilidade de o desvio continuar abrindo."
        >
          <ScenarioTable list={list} expected={expected} spot={projection.spot} />
        </Chapter>

        <Chapter
          number="07"
          kicker="simulador"
          title="Mude as premissas. O número obedece."
          lede="As três entradas do modelo são estas. Arraste qualquer uma e veja o alvo se mover — é a forma mais rápida de conferir se a lógica faz sentido."
        >
          <Simulator />
        </Chapter>

        <Chapter
          number="08"
          kicker="riscos"
          title="O que faria este número estar errado."
          lede="Um modelo que não sabe onde quebra não é um modelo, é uma opinião com casas decimais. Estas são as hipóteses que, se falharem, derrubam o resultado."
        >
          <RiskList />
        </Chapter>
      </main>
      <SiteFooter />
    </div>
  );
}
