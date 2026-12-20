# Roadmap — proj1 · Bitcoin em 5 de janeiro de 2027

> Executa o PRD (`prd-project1.md`) na ordem de dependência abaixo.
> Uma fase só avança com os gates da linha correspondente verdes.

## Fase 1 — Fundação de dados e modelo
- [x] Gerar `src/data/btc-series.ts` (197 fechos mensais, 2010-08 → 2026-12) a partir da série pública auditada
- [x] Criar `src/lib/model.ts`: constantes do OLS, `fairValue`, `zScore`, `project`, `scenarios`, `rarity`, `formatUsd`
- [x] Teste de unidade do modelo com os três valores-âncora (48.994 / −1,658 / 147.896)
- Gates: 10 testes verdes · `tsc --noEmit` exit 0 · constantes só em `model.ts`

## Fase 2 — Sistema visual
- [x] Recoloriar `src/styles.css` com os tokens "ledger" (papel escuro, tinta âmbar) em oklch, light e dark
- [x] Carregar Fraunces / Inter Tight / IBM Plex Mono no `__root.tsx` e registrar as famílias no `@theme`
- [x] Criar `chapter.tsx`, `kicker`, régua e primitivos tipográficos da apresentação
- Gates: 0 cores literais em `.tsx` · contraste AA no texto corrente · capa sem salto de layout

## Fase 3 — Gráfico do corredor
- [x] `corridor-chart.tsx`: SVG log com grade, faixa ±1σ, tendência, preço mensal, 4 halvings e nó de projeção
- [x] Legenda, eixos de ano/preço e `<title>`/`<desc>` acessíveis
- Gates: 7 décadas de preço em altura constante · H1–H4 nas datas corretas · 375px sem overflow horizontal (scrollWidth 375 = clientWidth 375)

## Fase 4 — Narrativa
- [x] Capa (`hero.tsx`) com o número, a data, a contagem de dias e a faixa de 90%
- [x] Capítulos 01–06: a pergunta, o corredor, o desvio, a reversão, a conta (waterfall), os cenários
- Gates: todo número vem de `model.ts` · texto em português · contraste 148k × 49k preservado

## Fase 5 — Simulador
- [x] `simulator.tsx` com três controles (spot, meia-vida, volatilidade) recalculando o alvo ao vivo
- Gates: estado inicial reproduz 48.994 · spot 90.000 → alvo 92.204 e spot 60.000 → alvo 62.695 (recálculo imediato) · `input type=range` nativo, operável por teclado

## Fase 6 — Metodologia e fechamento
- [x] `src/routes/modelo.tsx` com fórmulas, parâmetros, ajuste alternativo (2014+), fontes e limites
- [x] Riscos, fontes e disclaimer de não-recomendação no rodapé da apresentação
- Gates: fórmulas em texto puro · fontes com endpoint e data · disclaimer presente · `/modelo` renderiza (200, 3 tabelas, sem 404)

## Fase 7 — Verificação
- [x] Build verde, `tsc --noEmit` limpo, lint sem erros novos, testes verdes
- [x] Preview na 3000 servindo o conteúdo real; desktop e mobile inspecionados; console limpo
- Gates: `vite build` ✓ · `tsc` ✓ · `eslint src` 0 erros (6 warnings pré-existentes em `components/ui`) · vitest 10/10 · console 0 erros em carga limpa · `src/routeTree.gen.ts` regenerado pelo plugin, nunca editado à mão

Próximo remix: —
