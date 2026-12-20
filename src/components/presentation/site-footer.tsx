import { Link } from "@tanstack/react-router";

import { AS_OF, TARGET_DATE, formatDateLong } from "@/lib/model";

const SOURCES = [
  {
    name: "CoinGecko",
    endpoint: "/simple/price?ids=bitcoin&vs_currencies=usd",
    use: "preço de referência",
  },
  {
    name: "CoinGecko",
    endpoint: "/coins/bitcoin/market_chart?days=365&interval=daily",
    use: "volatilidade realizada e extremos de 52 semanas",
  },
  {
    name: "blockchain.info",
    endpoint: "/charts/market-price?timespan=all&sampled=true",
    use: "série completa para o ajuste do corredor",
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-[1180px] px-6 py-16 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="font-display text-2xl">Fontes e limites</h2>
            <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-muted-foreground">
              Todos os números desta página vêm das três séries abaixo, coletadas em{" "}
              {formatDateLong(AS_OF)}. O dataset completo está versionado no repositório e o cálculo
              é reproduzível a partir dele.
            </p>
            <Link
              to="/modelo"
              className="mt-6 inline-block font-mono text-[10px] uppercase tracking-[0.18em] text-primary underline decoration-primary/40 underline-offset-4"
            >
              ver metodologia completa
            </Link>
          </div>

          <dl className="divide-y divide-border border-y border-border">
            {SOURCES.map((source) => (
              <div
                key={source.endpoint}
                className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[7rem_1fr] sm:gap-4"
              >
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  {source.name}
                </dt>
                <dd>
                  <code className="block font-mono text-[11px] break-all text-foreground">
                    {source.endpoint}
                  </code>
                  <span className="mt-1 block text-xs text-muted-foreground">{source.use}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-14 border-t border-border pt-8">
          <p className="max-w-[72ch] text-xs leading-relaxed text-muted-foreground">
            <strong className="font-normal text-foreground">
              Isto não é recomendação de investimento.
            </strong>{" "}
            O documento apresenta um modelo estatístico, com premissas explícitas, intervalos
            declarados e riscos listados. Projeções sobre {formatDateLong(TARGET_DATE)} são incertas
            por construção: a faixa de 90% existe justamente porque o número central pode estar
            errado. Nenhuma decisão financeira deveria se apoiar apenas nele.
          </p>
          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            snapshot {formatDateLong(AS_OF)} · modelo de três camadas · dados públicos
          </p>
        </div>
      </div>
    </footer>
  );
}
