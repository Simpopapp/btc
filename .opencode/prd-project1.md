# PRD — project1 · "Bitcoin em 5 de janeiro de 2027"

> Documento de produto e engenharia derivado de `.opencode/project1.md`.
> Escopo: apresentar o valor do Bitcoin em 5 de janeiro de 2027 e a lógica
> que produz esse valor.
> Versão: 1.0 · Data de referência dos dados: 2026-12-20T03:21Z.
> Papel deste arquivo: define **o como**. O "o quê / por quê" vive em
> `project1.md`; a ordem de execução vive em `roadmap-proj1.md`.

---

## 1. Sumário executivo

O planejamento pede uma coisa só: dizer **qual será o valor do Bitcoin em
5 de janeiro de 2027** e **mostrar a lógica que leva a esse valor**. Não é
um texto de opinião, é uma apresentação com um número na frente e uma
derivação auditável atrás.

A resposta deste PRD, já calculada com dados de mercado reais:

| Item | Valor |
|---|---|
| Preço de referência (spot) | **US$ 46.299** em 20/12/2026 03:21 UTC |
| Alvo do modelo (mediana) | **US$ 48.994** em 05/01/2027 |
| Intervalo de 68% | US$ 44.197 — US$ 54.309 |
| Intervalo de 90% | US$ 41.356 — US$ 58.039 |
| Retorno implícito no horizonte | **+5,8%** em 16 dias |
| Valor de tendência na data-alvo | US$ 147.896 (corredor de potência) |
| Desconto atual frente à tendência | **−1,66σ** (−68,7% do valor de tendência) |

O ponto central do produto é o **contraste entre dois números**: a
tendência diz US$ 148 mil, o horizonte de 16 dias diz US$ 49 mil. A
apresentação existe para explicar por que os dois estão certos ao mesmo
tempo — e o que teria de acontecer para o preço tocar o primeiro até
janeiro.

Esse contraste é o argumento editorial inteiro. Qualquer decisão de
produto abaixo serve a ele.

---

## 2. Ponto de partida e leitura do planejamento

`.opencode/project1.md` contém, na íntegra:

> "uma apresentação do valor que o bitcoin vai estar em 5 de janeiro de
> 2027 e a lógica que levou à esse valor"

Três exigências explícitas e uma implícita:

1. **Apresentação** — formato de apresentação, não de artigo nem de
   dashboard. Lê-se de cima para baixo, tem ritmo, tem capítulos.
2. **Um valor datado** — 5 de janeiro de 2027, uma data específica, não
   "fim de 2027". A data é o contrato.
3. **A lógica** — o caminho até o número precisa ser mostrado, não
   afirmado.
4. *Implícita:* credibilidade. Um número inventado não serve; um número
   derivado de dados públicos e de um método reproduzível serve.

O planejamento não define público, tom, nem tecnologia. Este PRD decide:
público é quem já ouviu falar de Bitcoin e desconfia de previsão (o
cético informado); o tom é editorial-financeiro, seco, sem euforia; a
tecnologia é o que o repositório já tem.

### 2.1 O que o produto **não** é

- Não é recomendação de investimento. Nenhuma seção diz "compre".
- Não é um painel de preço ao vivo. O preço ao vivo é insumo, não
  produto.
- Não é um artigo de opinião sobre o futuro do Bitcoin. O modelo é
  declaradamente um modelo, com limites declarados.
- Não é uma promessa. Toda projeção aparece com intervalo.

---

## 3. Auditoria do ambiente e do código (verificado)

Antes de planejar a construção, o ambiente foi inspecionado. Fatos
confirmados, não supostos:

| Fato | Evidência |
|---|---|
| Framework | TanStack Start 1.168 + TanStack Router 1.170 (file-based), React 19.2 |
| Build | Vite 8.1 + `@lovable.dev/vite-tanstack-config` |
| Estilo | Tailwind v4 via `src/styles.css` com `@theme inline` e tokens oklch |
| Componentes | shadcn/Radix completos em `src/components/ui/` (46 arquivos) |
| Gráficos | `recharts@2.15` instalado (não obrigatório — ver §7.3) |
| Ícones | `lucide-react@0.575` |
| Dados | **nenhum** banco, **nenhum** segredo, **nenhum** serviço externo |
| Rotas | `src/routes/index.tsx` é o placeholder oficial (`data-lovable-blank-page-placeholder`) |
| Teste existente | `src/test/app-routing.test.tsx` valida que `/` casa com uma rota real |
| Gerado | `src/routeTree.gen.ts` — nunca editar |
| Ambiente | compose externo com um serviço `web` (Vite dev na 3000), sem segredos |

Consequências diretas para o desenho:

- **Zero backend.** Toda a matemática roda no cliente sobre um dataset
  versionado. Não há `createServerFn`, não há banco, não há latência.
- **Dataset embutido.** O histórico de preços vira um módulo TypeScript
  estático, gerado a partir de dados públicos — não `fetch` em runtime.
  Motivo: o produto precisa abrir instantaneamente, funcionar offline e
  nunca quebrar por rate limit de API pública.
- **`index.tsx` é substituído integralmente.** O placeholder é
  explicitamente descartável ("Replace this placeholder").
- **O teste existente continua válido** — ele só exige que `/` resolva
  para uma rota. Nada a mudar nele.
- **Sem migrações, sem seeds, sem autenticação.** O gate de ambiente é
  só: build verde + página real servida.

---

## 4. Dados de mercado (auditados em 20/12/2026)

### 4.1 Fontes efetivamente consultadas

| Fonte | Endpoint | Uso | Status |
|---|---|---|---|
| CoinGecko | `/simple/price?ids=bitcoin&vs_currencies=usd` | spot de referência | OK — 46.292 |
| CoinGecko | `/coins/bitcoin/market_chart?days=365&interval=daily` | volatilidade realizada, máximas/mínimas de 52 semanas | OK — 366 pontos |
| blockchain.info | `/charts/market-price?timespan=all&sampled=true` | série histórica completa para o ajuste | OK — 1.490 dias com preço > 0 |

Limitação registrada: o plano público da CoinGecko recusa janelas
maiores que 365 dias (`error_code 10012`). Por isso a série longa vem da
blockchain.info e a janela curta da CoinGecko. As duas concordam na
ordem de grandeza do preço corrente.

### 4.2 Fotografia do mercado na data de referência

| Métrica | Valor |
|---|---|
| Spot | US$ 46.299 |
| Máxima histórica | US$ 123.519 em 06/10/2025 |
| Queda desde a máxima | −62,5% (440 dias) |
| Máxima de 52 semanas | US$ 95.334 em 14/01/2026 |
| Mínima de 52 semanas | US$ 47.490 em 08/12/2026 |
| Média de 52 semanas | US$ 73.475 |
| Volatilidade realizada (365d) | 49,2% anualizada (2,58% diária) |
| Último halving | 20/04/2024 — 32,0 meses atrás |
| Próximo halving (estimado) | ~20/04/2028 — 487 dias |
| Dias até a data-alvo | 16 |

Leitura: o ativo está 62% abaixo da máxima histórica, no ponto mais baixo
em doze meses, e a 16 dias da data que o produto precisa responder. Um
modelo que ignorasse esse estado responderia com a tendência e erraria
por um fator de três.

### 4.3 Halving → pico (base do argumento cíclico)

| Halving | Preço no dia | Pico nos 18 meses seguintes | Múltiplo |
|---|---|---|---|
| 28/11/2012 | US$ 13 | US$ 1.134 | 87× |
| 09/07/2016 | US$ 663 | US$ 18.912 | 28× |
| 11/05/2020 | US$ 9.822 | US$ 63.554 | 6,5× |
| 20/04/2024 | US$ 61.281 | US$ 123.519 | 2,0× |

O múltiplo decresce monotonicamente a cada ciclo. Isso é usado na
apresentação como **contexto de escala**, jamais como extrapolação: o
produto diz explicitamente que a série de múltiplos é decrescente e que
o ciclo de 2024 já entregou seu pico (06/10/2025).

---

## 5. O modelo — derivação completa

Esta seção é a espinha dorsal do produto. Tudo que aparece na tela é uma
função destas fórmulas. Nenhum número exibido é escolhido à mão.

### 5.1 Camada 1 — o corredor de potência (tendência)

Modelo: a média do logaritmo do preço cresce linearmente com o logaritmo
do tempo desde o bloco gênese (03/01/2009).

```
log10 P(t) = a + b · log10 d(t)        d(t) = dias desde 03/01/2009
```

Ajuste por mínimos quadrados ordinários sobre **1.490 observações
diárias** com preço > 0 (18/08/2010 → 08/12/2026):

| Parâmetro | Valor |
|---|---|
| a (intercepto) | −16,159236 |
| b (expoente) | 5,586539 |
| R² | 0,96015 |
| σ (desvio-padrão dos resíduos em log10) | 0,3006 |
| n | 1.490 |

O expoente **5,59** é o número mais citado do modelo: cada duplicação do
tempo desde o gênese multiplica o preço por 2^5,59 ≈ 48. É uma lei de
escala, não uma previsão de curto prazo.

Valores derivados:

- Tendência em 20/12/2026: **US$ 145.897**
- Tendência em 05/01/2027: **US$ 147.896** (+1,4% em 16 dias — a
  tendência anda devagar em janelas curtas)

Ajuste alternativo (só era moderna, 2014+), usado apenas como checagem de
robustez na tela de metodologia:

| Parâmetro | Valor |
|---|---|
| a | −15,122065 |
| b | 5,299508 |
| R² | 0,90528 |
| σ | 0,2643 |
| Tendência em 05/01/2027 | US$ 129.198 |

Os dois ajustes diferem 13% no valor de tendência — o produto mostra os
dois e usa o de série completa como principal, por ser o que o dataset
inteiro sustenta.

### 5.2 Camada 2 — o desvio (onde o preço está agora)

```
z(t) = log10( P(t) / F(t) ) / σ
```

Com P = 46.299 e F = 145.897: `z = −1,658σ`.

Raridade medida no próprio dataset:

- **15 de 1.490 dias** (1,01%) fecharam com z ≤ −1,66
- **2 de 197 meses** (1,0%)
- Mínimo histórico: z = −2,46 em 05/10/2010

Ou seja: o preço está num nível que só existiu em ~1% da história do
ativo — e **todos** esses dias caem entre agosto e outubro de 2010, no
início da descoberta de preço, quando o Bitcoin valia centavos. Nos
últimos quinze anos, o desvio nunca chegou tão fundo. Esse é o gancho
editorial da seção 03 da apresentação.

### 5.3 Camada 3 — a velocidade de reversão (meia-vida)

O desvio não é ruído branco: ele persiste. Ajuste AR(1) na série **mensal**
de z (197 pontos):

```
z_{t+1} = φ · z_t + ε        φ = 0,9094
meia-vida H = −ln2 / ln φ = 7,30 meses = 222,1 dias
```

Interpretação: metade do desvio atual em relação ao corredor tende a
desaparecer em ~7 meses. Isso é lento comparado ao horizonte do produto.

### 5.4 Camada 4 — a projeção no horizonte de 16 dias

Reversão parcial para a tendência com o fator de decaimento exato do
AR(1):

```
Δt = 16 dias
κ  = 1 − 2^(−Δt / H) = 1 − 2^(−16/222,1) = 0,0487

log10 P(T) = log10 P(agora) + κ · [ log10 F(T) − log10 P(agora) ]
```

Cálculo:

```
log10 P(T) = 4,66557 + 0,0487 · (5,16994 − 4,66557)
           = 4,66557 + 0,02456
           = 4,69013
P(T)       = US$ 48.994
```

Em palavras: **4,87% da distância** entre o preço e a tendência se fecha
em 16 dias. O resto continua aberto. É por isso que o número é US$ 49
mil e não US$ 148 mil.

> Correção registrada: a primeira versão deste PRD usou
> `κ = 1 − e^(−Δt/H)`, tratando a meia-vida como constante de tempo.
> Isso inflava κ em ln2. A forma correta é `1 − 2^(−Δt/H)`, consistente
> com `z(t) = z₀ · φ^t`. O alvo passou de US$ 50.191 para US$ 48.994.

### 5.5 Camada 5 — incerteza

Desvio do horizonte a partir da volatilidade realizada de 365 dias:

```
σ_16d = 0,492 · sqrt(16/365) = 0,1030   (10,3%)
```

Bandas multiplicativas em torno da mediana:

| Cobertura | Faixa |
|---|---|
| 68% (±1σ) | US$ 44.197 — US$ 54.309 |
| 90% (±1,645σ) | US$ 41.356 — US$ 58.039 |
| 95% (±2σ) | US$ 39.871 — US$ 60.201 |

Assimetria declarada: as bandas são log-normais (o produto deixa isso
explícito), portanto o limite superior é mais distante da mediana que o
inferior. Uma faixa simétrica seria matematicamente errada.

### 5.6 Cenários

Três regimes, com probabilidades declaradas como julgamento (não
estimadas dos dados):

| Cenário | Prob. | Regra | Valor |
|---|---|---|---|
| Continuidade | 55% | κ calibrado (0,0487) | US$ 48.994 |
| Ruptura de alta | 20% | κ = 0,30 — corredor reafirma rápido | US$ 65.597 |
| Capitulação | 25% | z vai a −2,2σ | US$ 32.258 |

Valor esperado ponderado: **US$ 48.130**.

A mediana (US$ 48.994) é o número de capa; o valor esperado aparece na
seção de cenários como leitura secundária. A diferença entre os dois
(1,8%) é consequência da assimetria log-normal e é explicada na tela.

### 5.7 O que o modelo explicitamente não faz

- Não modela fluxo de ETF, taxas de juros, liquidez global ou regulação
  como variáveis — não há série pública confiável no dataset disponível.
  Esses fatores aparecem como **qualitativos** na seção de riscos.
- Não prevê o preço de fechamento exato do dia 05/01/2027 em nenhuma
  bolsa específica. O alvo é o preço de mercado agregado.
- Não usa o ciclo de halving como entrada numérica. O ciclo aparece como
  contexto, com a ressalva de que os múltiplos são decrescentes.

---

## 6. Decisões de produto

| # | Decisão | Justificativa |
|---|---|---|
| D1 | Uma única rota de apresentação (`/`) + uma rota de metodologia (`/modelo`) | O pedido é uma apresentação; a metodologia é anexo auditável, não uma segunda narrativa |
| D2 | Número de capa = mediana do modelo, não a tendência | A pergunta é sobre uma data específica; a tendência responde outra pergunta |
| D3 | Dataset embutido, sem fetch em runtime | Confiabilidade, velocidade, ausência de rate limit |
| D4 | Simulador interativo com 3 controles | "A lógica" fica verificável pelo leitor: ele mexe e vê o número mudar na direção certa |
| D5 | Gráfico em SVG próprio, não Recharts | Controle total do corredor log, do marcador de projeção e da tipografia; menos JS no cliente |
| D6 | Tema escuro "ledger" com âmbar | Identidade própria; evita a estética genérica de IA (roxo/índigo sobre branco) |
| D7 | Sem backend, sem banco, sem auth | Nada no escopo exige persistência; adicionar seria custo sem retorno |
| D8 | Enxame de subagentes não utilizado | O pacote é uma fatia vertical única e fortemente acoplada (um documento + um modelo). Dividir produziria conflito de contrato visual e de constantes. Decisão registrada aqui conforme o protocolo |
| D9 | Números sempre com fonte e data na tela | Sem isso o produto vira boato |

---

## 7. Arquitetura técnica

### 7.1 Rotas

| Rota | Arquivo | Papel |
|---|---|---|
| `/` | `src/routes/index.tsx` | Apresentação: 8 capítulos, do número de capa aos riscos |
| `/modelo` | `src/routes/modelo.tsx` | Metodologia: fórmulas, tabelas de parâmetros, ajuste alternativo, fontes, limites |

Ambas com `head()` próprio (title, description, og) — nada de "Lovable App".

### 7.2 Módulos

```
src/lib/model.ts          # constantes ajustadas + funções puras do modelo
src/data/btc-series.ts    # série mensal [t, preço] gerada a partir dos dados
src/components/presentation/
  hero.tsx                # capa com o número e o countdown
  chapter.tsx             # moldura de capítulo (numeração, rótulo, régua)
  corridor-chart.tsx      # SVG log: corredor, preço, halvings, projeção
  deviation-meter.tsx     # medidor de z-score e raridade
  reversion-diagram.tsx   # meia-vida visual
  projection-waterfall.tsx# decomposição do cálculo em 4 passos
  scenario-table.tsx      # cenários e valor esperado
  simulator.tsx           # sliders + recálculo ao vivo
  risk-list.tsx           # o que invalida a tese
  footer-method.tsx       # rodapé com fontes e disclaimer
```

Regra: componentes de apresentação não conhecem dados brutos; recebem
números já calculados por `model.ts`. Isso mantém uma única fonte de
verdade para a matemática e permite testar as funções isoladamente.

### 7.3 Gráfico

SVG escrito à mão com `viewBox` fixo e `preserveAspectRatio`, escala Y
logarítmica calculada por `log10`, escala X linear no tempo. Camadas, de
trás para frente: grade horizontal, faixa do corredor (±1σ), linha de
tendência, linha de preço mensal, marcadores de halving, nó de projeção
com conector tracejado até a tendência, eixo de anos.

Motivo de não usar Recharts: o corredor é uma faixa entre duas séries
log; em Recharts isso exige dois `Area` sobrepostos e o controle de
`domain`/`ticks` fica frágil. Em SVG puro o resultado é determinístico e
o bundle não cresce.

### 7.4 Acessibilidade

- Todo gráfico tem `role="img"` e `<title>`/`<desc>` descrevendo os
  dados em texto.
- Contraste mínimo 4,5:1 para texto corrente, 3:1 para texto grande.
- Números nunca dependem só de cor (cada cenário tem rótulo).
- `prefers-reduced-motion` desliga contagem e revelações.
- Controles do simulador são `<input type="range">` nativos com
  `aria-label` e valor exibido em texto.

### 7.5 Testes

- Estender `src/test/` com um teste de unidade do modelo:
  `fairValue`, `zScore`, `project` com valores esperados calculados à mão.
- Manter o teste de roteamento existente passando (rota `/` deve casar).

---

## 8. Design system

### 8.1 Direção

**Relatório anual impresso + terminal financeiro.** Papel escuro, tinta
âmbar, réguas de fio de cabelo, numerais tabulares, capítulos numerados
com muito respiro. Nada de gradiente decorativo, nada de cards flutuantes
com sombra difusa, nada de ícone genérico no topo de cada seção.

### 8.2 Tokens (oklch, adicionados a `src/styles.css`)

| Token | Uso | Light | Dark |
|---|---|---|---|
| `--background` | papel | `oklch(0.973 0.006 85)` | `oklch(0.155 0.008 65)` |
| `--foreground` | tinta | `oklch(0.19 0.012 60)` | `oklch(0.955 0.008 85)` |
| `--card` | superfície elevada | `oklch(0.99 0.004 85)` | `oklch(0.19 0.009 65)` |
| `--muted-foreground` | texto secundário | `oklch(0.47 0.012 65)` | `oklch(0.68 0.012 80)` |
| `--primary` | âmbar Bitcoin | `oklch(0.63 0.16 55)` | `oklch(0.78 0.15 62)` |
| `--border` | régua | `oklch(0.88 0.008 80)` | `oklch(0.3 0.01 70)` |
| `--chart-1` | tendência | `oklch(0.63 0.16 55)` | `oklch(0.78 0.15 62)` |
| `--chart-2` | preço | `oklch(0.55 0.06 240)` | `oklch(0.78 0.07 235)` |
| `--chart-3` | faixa/banda | `oklch(0.78 0.09 70)` | `oklch(0.6 0.09 70)` |
| `--chart-4` | alerta/risco | `oklch(0.58 0.16 25)` | `oklch(0.68 0.15 28)` |

Regra herdada do repositório: **nenhuma cor hardcoded em componente** —
sempre `bg-background`, `text-muted-foreground`, `stroke-[var(--chart-2)]`.

### 8.3 Tipografia

Carregada por `<link>` no `__root.tsx` (permitido pelo guia do projeto):

- **Fraunces** (serif variável, 300–700, `opsz`) — manchetes e o número
  de capa. Dá o tom de relatório impresso.
- **Inter Tight** (400/500/600) — texto corrente e UI.
- **IBM Plex Mono** (400/500) — todos os números, rótulos de eixo,
  micro-rótulos em caixa alta com `tracking` largo.

Escala: 12 / 14 / 16 / 20 / 28 / 40 / 64 / clamp(56px, 11vw, 148px) para
o número de capa.

### 8.4 Layout

- Coluna editorial de 68ch para texto; gráficos e tabelas sangram até
  1200px.
- Réguas horizontais de 1px separam capítulos; numeração `01 — 08` fixa
  à esquerda em telas grandes.
- Espaçamento vertical em progressão 96 / 128 / 160px.
- Mobile: uma coluna, números reduzidos, tabelas viram listas de
  definição.

### 8.5 Movimento

- Contagem do número de capa (1,1s, easing `cubic-bezier(.16,1,.3,1)`).
- Traço do gráfico revelado por `stroke-dashoffset` ao entrar na viewport.
- Nenhuma animação em loop. Nenhum parallax.
- Tudo desligado sob `prefers-reduced-motion: reduce`.

---

## 9. Roteiro editorial da apresentação

| # | Capítulo | Conteúdo | Dado na tela |
|---|---|---|---|
| 00 | Capa | "US$ 48.994 · 5 de janeiro de 2027" + contagem de dias + faixa de 90% | 48.994 · 41.356–58.039 · 16 dias |
| 01 | A pergunta | Por que uma data específica muda a resposta | — |
| 02 | O corredor | Lei de potência, R², σ, o expoente 5,59 | 145.897 · 0,96 · 0,3006 |
| 03 | O desvio | −1,66σ, 1% dos dias, queda de 62,5% | 15/1.490 dias |
| 04 | A reversão | Meia-vida de 222 dias, κ = 4,87% | 7,3 meses · 4,87% |
| 05 | A conta | Waterfall de 4 passos: spot → tendência → κ → alvo | 46.299 → 147.896 → 4,87% → 48.994 |
| 06 | Cenários | Bear/base/bull + valor esperado | 32.258 / 48.994 / 65.597 · 48.130 |
| 07 | Simulador | Três sliders recalculando o alvo | interativo |
| 08 | Riscos e método | O que invalida a tese; fontes; disclaimer | — |

---

## 10. Fases, escopo e critérios de aceite

### Fase 1 — Fundação de dados e modelo

Entregáveis: `src/data/btc-series.ts` (197 pontos mensais), `src/lib/model.ts`
(constantes, `fairValue`, `zScore`, `project`, `scenarios`, `rarity`).

Aceite:
- `project()` devolve 48.994 ± 1 para o caso base.
- `zScore(46299, 2026-12-20)` devolve −1,658 ± 0,005.
- `fairValue(2027-01-05)` devolve 147.896 ± 1.
- Teste unitário cobrindo os três casos, verde.

### Fase 2 — Sistema visual

Entregáveis: tokens em `styles.css`, fontes no `__root.tsx`, componentes
`chapter`, `hero`, primitivos de régua e rótulo.

Aceite:
- Nenhuma cor literal em `.tsx` (auditar com `rg`).
- Contraste AA nos textos correntes.
- Capa renderiza o número com numeral tabular, sem salto de layout.

### Fase 3 — Gráfico do corredor

Entregáveis: `corridor-chart.tsx`.

Aceite:
- Escala log correta: 10× de preço ocupa altura constante.
- Corredor ±1σ visível atrás da linha de preço.
- Marcadores dos 4 halvings posicionados nas datas corretas.
- Nó de projeção em 05/01/2027 com conector até a tendência.
- `<title>`/`<desc>` presentes; legível em 375px.

### Fase 4 — Narrativa

Entregáveis: capítulos 01–06, waterfall, tabela de cenários.

Aceite:
- Cada número exibido vem de `model.ts`; nenhum literal solto.
- Texto em português, sem jargão não explicado.
- Ordem narrativa mantém o contraste 148k × 50k.

### Fase 5 — Simulador

Entregáveis: `simulator.tsx`.

Aceite:
- Três controles: preço (20k–120k), meia-vida (60–540 dias), σ (0,5×–2×).
- Alvo recalcula a cada mudança, sem debounce perceptível.
- Estado inicial reproduz exatamente o número de capa.
- Funciona por teclado.

### Fase 6 — Metodologia e fechamento

Entregáveis: `src/routes/modelo.tsx`, rodapé com fontes e disclaimer.

Aceite:
- Fórmulas reproduzíveis em texto (sem MathJax).
- Ajuste alternativo (2014+) documentado com seus parâmetros.
- Fontes com nome, endpoint e data de coleta.
- Disclaimer de não-recomendação presente.

### Fase 7 — Verificação

Aceite:
- `vite build` verde.
- `tsc --noEmit` limpo.
- Lint sem erros novos.
- Testes verdes (modelo + roteamento).
- Preview em 3000 servindo o conteúdo real; mobile e desktop
  inspecionados; sem erro de console.

---

## 11. Riscos e mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| O número parecer arbitrário | Produto perde a razão de existir | Derivação visível em 4 passos + metodologia auditável + dataset versionado |
| Modelo de lei de potência ser criticado como sobreajuste | Credibilidade | Mostrar R², σ, ajuste alternativo e o que o modelo não faz (§5.7) |
| Preço mudar e a página envelhecer | Número defasado | Data de referência carimbada em cada seção + nota de "snapshot" no rodapé |
| Excesso de densidade textual | Leitor abandona | Ritmo de capítulos curtos, um número por tela, tipografia grande |
| Parecer recomendação de investimento | Risco regulatório/reputacional | Disclaimer explícito, ausência de CTA, linguagem condicional |
| Gráfico SVG quebrar no mobile | Layout | `viewBox` + `preserveAspectRatio`, testado em 375px |
| Fontes web não carregarem | Tipografia cai | `font-display: swap` + fallback de sistema declarado |

---

## 12. Gates de qualidade (por fase)

1. Build verde (`vite build`) e `tsc --noEmit` limpo.
2. Testes verdes; nenhum teste novo pulado.
3. Nenhuma cor hardcoded em componente.
4. Nenhum número exibido fora de `model.ts`.
5. `src/routeTree.gen.ts` intocado.
6. Preview servindo conteúdo real em 3000 (não placeholder).
7. Console do navegador sem erros.
8. Layout íntegro em 375px, 768px e 1280px.
9. Texto em português, sem lorem ipsum.
10. Nenhum segredo, nenhum dado pessoal.

---

## 13. Rastreabilidade

| Número na tela | Origem |
|---|---|
| 46.299 | CoinGecko `simple/price`, 20/12/2026 03:21 UTC |
| 145.897 / 147.896 | `10^(a + b·log10 d)` com a, b do ajuste §5.1 |
| 0,96015 · 0,3006 · 1.490 | OLS sobre blockchain.info, §5.1 |
| −1,658σ | §5.2 |
| 15/1.490 · 2/197 | contagem de dias/meses com z ≤ −1,66, §5.2 |
| 0,9094 · 7,30 meses · 222,1 dias | AR(1) mensal, §5.3 |
| 4,87% | κ = 1 − 2^(−16/222,1), §5.4 |
| 48.994 | §5.4 |
| 44.197–54.309 · 41.356–58.039 | §5.5 |
| 65.597 · 32.258 · 48.130 | §5.6 |
| 123.519 (06/10/2025) · 95.334 · 47.490 · 73.475 | §4.2 |
| 49,2% | volatilidade anualizada dos últimos 365 dias |

---

## 14. Registro de decisões do agente

- **Nenhuma pergunta ao usuário.** O planejamento é suficiente; dúvidas
  foram resolvidas com dados e registradas aqui.
- **Sem enxame de subagentes** (D8), justificado por acoplamento.
- **Sem backend** (D7), justificado por ausência de requisito.
- **Ajuste principal = série completa**, alternativo exibido por
  transparência, não por indecisão.
- **Probabilidades dos cenários são julgamento declarado**, não
  estimativa estatística — dito na tela.
- Se o preço de referência mudar antes da entrega, atualiza-se apenas o
  snapshot em `btc-series.ts`; o resto do modelo é função dele.
