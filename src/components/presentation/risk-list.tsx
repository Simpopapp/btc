const RISKS = [
  {
    title: "O corredor deixa de ser atrator",
    body: "A lei de potência é uma regularidade histórica, não uma lei física. Se a adoção estagnar — saídas líquidas persistentes de ETF, regulação hostil em mercados grandes, perda de função de reserva de valor — o preço pode ficar abaixo da tendência por anos, e a reversão que este modelo assume simplesmente não acontece.",
  },
  {
    title: "A meia-vida é mais longa do que 222 dias",
    body: "A meia-vida foi medida na série inteira, que é dominada por ciclos de alta volatilidade. Em quedas longas — 2014–2015, 2018, 2022 — o desvio levou mais tempo para fechar. Se a meia-vida real for o dobro, κ cai pela metade e o alvo fica ainda mais perto do preço de hoje.",
  },
  {
    title: "A volatilidade muda de regime",
    body: "A faixa de 90% usa a volatilidade realizada dos últimos doze meses. Um regime de 80% ao ano alargaria a faixa em mais de 60%; um regime de 30% a estreitaria. A mediana não muda, a incerteza sim.",
  },
  {
    title: "Evento idiossincrático",
    body: "Falência de uma corretora grande, falha de custódia, ataque a uma ponte ou proibição em um mercado relevante não estão no modelo — e são exatamente o tipo de evento que produz os 5% fora da faixa de 90%.",
  },
  {
    title: "O snapshot envelhece",
    body: "O preço de referência é de 20 de dezembro de 2026. Cada dia que passa move o ponto de partida; o método continua válido, o número não. Qualquer leitura posterior deve recalcular com o preço do dia.",
  },
];

export function RiskList() {
  return (
    <ol className="mt-12 divide-y divide-border border-y border-border">
      {RISKS.map((risk, index) => (
        <li
          key={risk.title}
          className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-7 md:grid-cols-[3rem_1fr_2fr] md:gap-x-8"
        >
          <span className="font-mono text-xs text-muted-foreground">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="font-display text-lg leading-snug md:text-xl">{risk.title}</h3>
          <p className="col-start-2 mt-3 max-w-[58ch] text-sm leading-relaxed text-muted-foreground md:col-start-3 md:mt-0">
            {risk.body}
          </p>
        </li>
      ))}
    </ol>
  );
}
