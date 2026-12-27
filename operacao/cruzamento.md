# O que muda ao cruzar indicadores?

**Conclusão da edição de dezembro de 2026.** No IPCA, a combinação de Focus e Selic com o histórico do próprio índice diminuiu o erro médio mensal nos dois períodos. A queda frente à seleção ativa foi de 5,1% e 17,1%. Houve um acerto em 24 e outro em 11, dentro de 4% do realizado. A regra ativa também acertou uma vez em cada intervalo. Não há evidência suficiente para substituir o modelo.

**O benefício varia por prazo.** Em um mês, acrescentar o bloco de expectativas à regressão individual melhorou o MAE em 17 de 27 séries e piorou em 10. Com o painel completo, houve ganho em apenas sete. Em 12 meses, o painel completo teve erro menor que a produção em três. A comparação com a regressão individual isola o efeito de acrescentar variáveis. A comparação com a produção também inclui a mudança do algoritmo.

## Fontes e unidades

A API passou de 16 para 27 séries com aprendizado individual. São 124 meses adicionais por série nova, de agosto de 2016 a novembro de 2026. Cada link na [tabela de indicadores](https://indices.jcem.pro/#series) leva ao JSON ou à consulta de origem. Os códigos e as escalas estão em [complementos](../config/complementos.json) e [indicadores](../config/indicadores.json).

| Identificador | Origem e interpretação | Alvo do aprendizado |
|---|---|---|
| ptax | [BCB 3698](https://www3.bcb.gov.br/sgspub/consultarvalores/consultarValoresSeries.do?hdOidSeriesSelecionadas=3698&method=consultarGraficoPorId), média mensal de venda, R$/US$ | Variação da média de venda |
| icbr, agro, metal, energia | [BCB, tabela 2](https://www.bcb.gov.br/content/indeco/indicadoresselecionados/IE-20200227.pdf#page=2), SGS 27574–27577. Índice de commodities em reais e três componentes | Variação do nível em cada prazo |
| ipcadp, ipcaex0, ipcama, ipcams | BCB 16122, 11427, 11426 e 4466. Dupla ponderação, exclusão e médias aparadas sem e com suavização | Variação acumulada por composição |
| difusao | [BCB 21379](https://dadosabertos.bcb.gov.br/dataset/21379-indice-nacional-de-precos-ao-consumidor-amplo-ipca---indice-de-difusao). Parcela dos subitens do IPCA que subiram | Média das parcelas em % |
| focus | [Expectativas de Mercado do BCB](https://dadosabertos.bcb.gov.br/dataset/expectativas-mercado), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Última mediana de cada mês para o IPCA nos 12 meses seguintes, base 0, sem suavização | Média das expectativas em %. A realização do IPCA é outra série |

A consulta de conferência encontrou uma repetição de 23/04/2025 com valor idêntico na [PTAX diária](https://dadosabertos.bcb.gov.br/dataset/dolar-americano-usd-todos-os-boletins-diarios). Usando uma cotação por data, todos os meses conferiram com o SGS na precisão publicada. O coletor usa diretamente a média mensal do BCB. As quatro séries do IC-Br conferiram também com a tabela do BCB em dezembro de 2019 e janeiro de 2020. Nova consulta em blocos diferentes e Focus em ordem inversa confirmaram as 1.364 observações.

**Inflação implícita brasileira (BEI).** Permanece pendente. Os [termos do ANBIMA Data](https://www.anbima.com.br/pt_br/termos-de-uso-do-anbima-data.htm) restringem a formação e redistribuição de uma base histórica. A [Susep](https://www.gov.br/susep/pt-br/assuntos/informacoes-ao-mercado/solvencia-supervisao-prudencial/monitoramento-prudencial/capital-minimo-requerido-e-tap/modelo-de-interpolacao-e-extrapolacao-da-ettj) usa a curva de cupom IPCA estimada pela ANBIMA. As [taxas do Tesouro Direto](https://www.tesourotransparente.gov.br/ckan/dataset/df56aa42-484a-4a59-8184-7676580c81e3/resource/1a8eb2e3-4902-4a38-a1eb-6410f23d90de/download/taxa.pdf) são de títulos específicos. Para obter uma medida comparável é necessário alinhar vencimentos, fluxos, convenção e prazos das curvas nominal e real. Não foi confirmada uma série gratuita, contínua, redistribuível e com metodologia compatível. O Focus é uma pesquisa separada.

## Protocolo

O [protocolo anterior ao teste](https://github.com/jcempro/indices/commit/3416150) estende o [estudo inicial](previsao.md). O painel segue as famílias investigadas por [Araujo e Gaglianone, 2023](https://www.bcb.gov.br/content/publicacoes/WorkingPaperSeries/wps561.pdf) e pelo [BCB, 2025](https://www.bcb.gov.br/content/ri/relatorioinflacao/202512/rpm202512b6p.pdf). A regressão [ridge](https://doi.org/10.1080/00401706.1970.10488634) estabiliza coeficientes correlacionados, mas variáveis adicionais ainda podem piorar previsões. Os desenhos e resultados aqui são próprios.

- **Origens móveis.** Para cada indicador, 24 decisões de dezembro de 2023 a novembro de 2025, com 1 e 12 meses completos à frente. Depois, 11 decisões mensais de dezembro de 2025 a outubro de 2026. PNAD e IBC-Br terminam um mês antes. São 1.593 casos por estratégia e 12.744 previsões ao todo.
- **Comparações.** Recalcular a produção em cada origem, repetir o último valor e ajustar uma regressão por prazo com defasagens 1, 2 e 12 e médias de 3 e 12 meses. Cada variante cruzada mantém esses cinco atributos. Os blocos incluem preços, núcleos e difusão, custos e câmbio, ou expectativas e Selic. O painel completo une os quatro. O próprio alvo é excluído dos atributos externos. Consulte a [lista exata](../config/cruzamento.json).
- **Disponibilidade.** Na origem de mês t, o último dado próprio é de t e cada indicador externo é de t−2. As linhas são alinhadas por competência. A regressão usa de 36 a 60 exemplos com alvos encerrados, sem penalizar o intercepto. Padronização limitada ao treino e penalidade 0,1. Cada ajuste prevê a média em log do período, reconvertida por composição, ou a média de níveis para PNAD, Focus e difusão.
- **Limites.** A defasagem é uma precaução. O histórico contém revisões e não reproduz todas as datas de divulgação. Os horizontes anuais consecutivos compartilham 11 meses. Há múltiplos testes, dependência entre indicadores e poucos blocos anuais independentes. Os resultados descrevem o passado e não constituem probabilidades de acerto.

## Comparação dos oito métodos

Cada célula traz **total de acertos · séries com MAE menor que a produção · séries com MAE menor que ridge individual**. Os totais são 648 por prazo principal e 297 na verificação posterior.

| Método | 1 mês | Posterior | 12 meses |
| --- | ---: | ---: | ---: |
| Produção | 49 · 0 · 10 | 33 · 0 · 10 | 79 · 0 · 22 |
| Último | 84 · 10 · 6 | 41 · 9 · 6 | 50 · 5 · 6 |
| Individual | 65 · 17 · 0 | 52 · 17 · 0 | 56 · 5 · 0 |
| Preços | 63 · 15 · 14 | 46 · 17 · 11 | 71 · 4 · 18 |
| Núcleos | 63 · 15 · 11 | 47 · 17 · 14 | 51 · 5 · 11 |
| Custos | 61 · 17 · 6 | 45 · 15 · 13 | 56 · 4 · 10 |
| Expectativas | 59 · 23 · 17 | 48 · 21 · 15 | 40 · 4 · 8 |
| Completo | 61 · 16 · 7 | 31 · 14 · 7 | 47 · 3 · 9 |

## Pilotos prospectivos

A seleção exige pelo menos 10% de redução do MAE contra a produção, sem perda de acertos e sem aumento de viés absoluto, maior erro, quantidade de superestimativas ou média dos excessos positivos sobre todas as decisões. O método de menor MAE dentre os elegíveis segue para avaliação. Os 11 meses adicionais podem vetar o escolhido mensal, sem selecionar outro. Dos oito candidatos mensais inicialmente elegíveis, só a PNAD passou pela segunda janela.

| Piloto | Prazo | MAE da produção → piloto em p.p. | Acertos do piloto em 24 |
|---|---|---|---|
| PNAD, repetir a última taxa | 1 mês | 0,5993 → 0,2125 | 17 |
| PTAX, ridge com IC-Br e componentes | 12 meses | 17,2378 → 10,9180 | 0 |
| IBC-Br, ridge individual | 12 meses | 2,3647 → 1,7711 | 1 |
| S&P 500 BRL, ridge individual | 12 meses | 12,0320 → 10,7216 | 0 |

Na PTAX a regressão individual teve MAE de 11,1528 p.p. Acrescentar commodities reduziu esse erro em cerca de 2,1%. A redução de 36,7% é em relação à regra ativa. Nenhum piloto alcançou aprovação integral. Os três pilotos anuais ainda carecem de validação em um segundo período.

Nas séries individuais, `Machinelearning.selecao` e `desempenho` continuam descrevendo a regra ativa. O campo opcional `Machinelearning.piloto.estimativas` registra as alternativas, na unidade de `selecao`. Seu `teste` preserva o [placar de seleção inicial](../config/pilotos.json), com erro em pontos percentuais e ganho frente à produção. A cada edição a previsão é recalculada, o teste inicial permanece identificado por sua última origem.

A primeira edição de cada competência em `main` fixa a previsão e o controle. A primeira edição que traz todo o período-alvo permite medir o resultado. O [avaliador prospectivo](../scripts/pilotos.ts) usa as datas de entrada no Pages registradas no Git, separa intervalos anuais sem sobreposição e exige dois blocos sucessivos de 12 antes de recomendar revisão. Não realiza troca automática. A data de uma edição pode ser posterior ao início do período-alvo, sobretudo em séries defasadas. Mede-se a primeira divulgação observável pela API, não a publicação original do órgão.

## Reprodução

Com Node.js 24 e os dados da edição do estudo, execute os comandos abaixo. Para avaliar os pilotos, use um clone com o histórico completo de `origin/main` atualizado.

```sh
node scripts/cruzamento.ts __tmp__painel.json
node --test tests/cruzamento.test.ts
node scripts/pilotos.ts
```

Os controles dos dados ficam em [pilotos.json](../config/pilotos.json). O relatório completo registra as previsões por origem e a decisão de cada método. Em `origens`, taxas compostas estão em fração e médias de níveis em %. O SHA-256 do arquivo gerado em Node 24.24 é `05fea19ab135524b105347463de895b1268eb6899a4dcdcbc83df0729094255c`.

## Resultados por indicador

Cada célula mostra **MAE em pontos percentuais (acertos)**. Compare cada bloco com a coluna Individual para isolar o efeito do cruzamento. Em Produção está a regra ativa, recalculada em cada decisão.

### 1 mês

| Indicador | Produção | Último | Individual | Preços | Núcleos | Custos | Expectativas | Completo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Poupança | 0,0432 (10) | 0,0263 (14) | 0,0303 (11) | 0,0286 (13) | 0,0333 (9) | 0,0315 (11) | 0,0348 (10) | 0,0370 (10) |
| IPCA | 0,2080 (1) | 0,3087 (0) | 0,2386 (0) | 0,2461 (1) | 0,2451 (1) | 0,2685 (1) | 0,1975 (1) | 0,2590 (0) |
| Selic | 0,1056 (4) | 0,0904 (5) | 0,0757 (8) | 0,0701 (7) | 0,0838 (5) | 0,0782 (8) | 0,0754 (6) | 0,0881 (4) |
| CDI | 0,1056 (4) | 0,0904 (5) | 0,0757 (8) | 0,0701 (7) | 0,0838 (5) | 0,0782 (8) | 0,0757 (4) | 0,0843 (5) |
| Ibovespa | 3,1707 (0) | 4,2754 (0) | 2,8651 (1) | 2,8944 (0) | 2,8482 (3) | 3,1223 (0) | 3,1438 (1) | 2,9334 (0) |
| IDIV | 2,5092 (0) | 3,8475 (0) | 2,4846 (0) | 2,3010 (0) | 2,4026 (0) | 2,5322 (0) | 2,7042 (0) | 2,4632 (0) |
| S&P 500 BRL | 3,5253 (1) | 4,6808 (0) | 3,6518 (0) | 3,7639 (0) | 3,5479 (0) | 3,4636 (0) | 3,2941 (0) | 3,0575 (0) |
| INPC | 0,2455 (0) | 0,3333 (3) | 0,2808 (0) | 0,2901 (1) | 0,2797 (1) | 0,3154 (0) | 0,2319 (1) | 0,2996 (2) |
| IGP-M | 0,5386 (1) | 0,5921 (0) | 0,5297 (0) | 0,5538 (0) | 0,5240 (0) | 0,6142 (0) | 0,4722 (1) | 0,5786 (0) |
| IGP-DI | 0,5320 (0) | 0,6067 (0) | 0,5477 (2) | 0,5507 (0) | 0,5321 (2) | 0,6004 (0) | 0,5129 (2) | 0,5615 (1) |
| IPC-Fipe | 0,2085 (0) | 0,2442 (2) | 0,2212 (0) | 0,2142 (0) | 0,2191 (1) | 0,2407 (0) | 0,2157 (0) | 0,2319 (0) |
| INCC-M | 0,2012 (2) | 0,1721 (1) | 0,1510 (2) | 0,1841 (1) | 0,1618 (2) | 0,1713 (2) | 0,1570 (1) | 0,1984 (2) |
| IPCA-15 | 0,1940 (0) | 0,2621 (0) | 0,2417 (0) | 0,2390 (0) | 0,2667 (0) | 0,2698 (0) | 0,2027 (1) | 0,2678 (0) |
| IBC-Br | 2,7639 (0) | 3,9849 (0) | 1,4641 (0) | 1,5063 (0) | 1,5201 (3) | 1,5554 (2) | 1,5094 (0) | 1,6151 (2) |
| Desemprego PNAD | 0,5993 (5) | 0,2125 (17) | 0,3171 (7) | 0,3285 (8) | 0,2949 (10) | 0,3060 (9) | 0,4314 (9) | 0,4883 (4) |
| TR | 0,0391 (1) | 0,0262 (6) | 0,0258 (4) | 0,0255 (3) | 0,0315 (1) | 0,0286 (2) | 0,0252 (2) | 0,0321 (2) |
| Dólar PTAX | 1,8658 (0) | 2,0151 (1) | 1,7065 (0) | 1,8670 (0) | 1,8173 (0) | 1,7938 (1) | 1,6697 (0) | 1,9921 (0) |
| IC-Br | 2,5395 (0) | 2,9818 (1) | 2,6252 (0) | 2,5744 (0) | 2,7892 (0) | 2,7657 (0) | 2,3127 (0) | 2,6385 (0) |
| IC-Br Agropecuária | 3,0212 (1) | 3,9893 (1) | 3,2100 (0) | 3,1781 (0) | 3,3756 (1) | 3,2860 (0) | 2,9823 (0) | 3,3095 (0) |
| IC-Br Metal | 3,3644 (0) | 4,4409 (0) | 3,3560 (1) | 3,5764 (0) | 3,4933 (0) | 3,4138 (0) | 3,3643 (0) | 3,3277 (1) |
| IC-Br Energia | 3,6818 (0) | 4,7291 (0) | 3,5903 (0) | 3,9483 (0) | 3,8922 (0) | 3,6064 (1) | 3,6673 (0) | 3,7408 (0) |
| IPCA-DP | 0,1351 (3) | 0,1204 (3) | 0,1229 (0) | 0,1120 (1) | 0,1221 (0) | 0,1194 (1) | 0,1093 (2) | 0,1111 (3) |
| IPCA-EX0 | 0,1854 (1) | 0,2150 (3) | 0,1730 (3) | 0,1627 (1) | 0,1822 (1) | 0,1748 (1) | 0,1783 (0) | 0,1884 (4) |
| IPCA-MA | 0,1203 (0) | 0,1137 (2) | 0,1225 (0) | 0,1100 (0) | 0,1253 (0) | 0,1143 (1) | 0,1140 (1) | 0,1030 (1) |
| IPCA-MS | 0,0762 (3) | 0,0854 (2) | 0,0798 (3) | 0,0737 (4) | 0,0786 (1) | 0,0694 (1) | 0,0808 (2) | 0,0711 (4) |
| Difusão do IPCA | 4,4842 (8) | 4,2671 (7) | 4,3164 (6) | 3,6624 (8) | 4,3063 (6) | 4,1503 (5) | 4,2983 (6) | 3,8545 (9) |
| Focus IPCA 12 meses | 0,5145 (4) | 0,2445 (11) | 0,2933 (9) | 0,3110 (8) | 0,3047 (11) | 0,3311 (7) | 0,2931 (9) | 0,3517 (7) |

### Verificação mensal posterior

| Indicador | Produção | Último | Individual | Preços | Núcleos | Custos | Expectativas | Completo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Poupança | 0,0130 (9) | 0,0156 (8) | 0,0179 (9) | 0,0175 (9) | 0,0185 (8) | 0,0207 (7) | 0,0188 (7) | 0,0204 (7) |
| IPCA | 0,2779 (1) | 0,3445 (1) | 0,2368 (3) | 0,2595 (1) | 0,2416 (1) | 0,2356 (0) | 0,2303 (1) | 0,2612 (0) |
| Selic | 0,0717 (2) | 0,0882 (3) | 0,0665 (5) | 0,0648 (5) | 0,0641 (4) | 0,0722 (5) | 0,0696 (5) | 0,0772 (3) |
| CDI | 0,0717 (2) | 0,0882 (3) | 0,0665 (5) | 0,0648 (5) | 0,0641 (4) | 0,0722 (5) | 0,0595 (6) | 0,0712 (4) |
| Ibovespa | 4,7117 (0) | 7,5582 (0) | 4,7305 (1) | 4,9159 (0) | 5,1247 (0) | 4,7703 (0) | 4,5599 (0) | 5,0304 (0) |
| IDIV | 4,6466 (0) | 7,2764 (0) | 4,5690 (0) | 4,5126 (0) | 4,5894 (0) | 4,5383 (0) | 4,3371 (0) | 4,8951 (0) |
| S&P 500 BRL | 3,4279 (0) | 4,6936 (0) | 3,5943 (0) | 3,4766 (0) | 3,9313 (1) | 3,5326 (0) | 3,7412 (0) | 3,7544 (0) |
| INPC | 0,3067 (1) | 0,3509 (0) | 0,2673 (1) | 0,2850 (0) | 0,2526 (1) | 0,2268 (1) | 0,2683 (1) | 0,2598 (0) |
| IGP-M | 1,0317 (0) | 1,0882 (0) | 0,9008 (0) | 0,8701 (0) | 0,8444 (0) | 0,7205 (0) | 0,8984 (0) | 0,6583 (0) |
| IGP-DI | 1,0153 (0) | 0,9927 (0) | 0,9404 (0) | 0,8775 (0) | 0,8678 (1) | 0,8676 (0) | 0,9105 (0) | 0,7466 (0) |
| IPC-Fipe | 0,1747 (1) | 0,1709 (0) | 0,1550 (1) | 0,1806 (0) | 0,1455 (1) | 0,1538 (0) | 0,1421 (0) | 0,1608 (0) |
| INCC-M | 0,2308 (0) | 0,2700 (0) | 0,1972 (1) | 0,2024 (2) | 0,2028 (1) | 0,1724 (1) | 0,2193 (0) | 0,2379 (1) |
| IPCA-15 | 0,2821 (1) | 0,4009 (0) | 0,3024 (1) | 0,3276 (0) | 0,3038 (0) | 0,3053 (1) | 0,2445 (3) | 0,3171 (0) |
| IBC-Br | 2,3648 (0) | 4,7418 (0) | 1,6300 (0) | 1,6913 (0) | 1,5901 (0) | 1,6196 (1) | 1,6401 (0) | 1,9223 (0) |
| Desemprego PNAD | 0,3030 (4) | 0,1909 (7) | 0,2349 (6) | 0,2337 (6) | 0,2094 (8) | 0,2173 (7) | 0,2205 (7) | 0,2106 (5) |
| TR | 0,0311 (2) | 0,0155 (7) | 0,0174 (3) | 0,0171 (2) | 0,0172 (2) | 0,0213 (4) | 0,0219 (1) | 0,0209 (1) |
| Dólar PTAX | 2,3889 (0) | 3,1729 (0) | 2,4883 (0) | 2,3672 (0) | 2,5172 (1) | 2,5896 (0) | 2,6426 (0) | 2,7316 (0) |
| IC-Br | 2,2342 (0) | 3,8470 (0) | 2,3802 (0) | 2,5435 (0) | 2,3521 (1) | 2,3312 (0) | 2,2093 (0) | 2,3753 (0) |
| IC-Br Agropecuária | 1,8388 (0) | 2,7801 (0) | 2,0394 (0) | 2,2110 (0) | 2,3884 (0) | 2,0742 (0) | 2,0738 (0) | 2,5459 (0) |
| IC-Br Metal | 4,5273 (0) | 6,1472 (0) | 4,9072 (0) | 5,6046 (0) | 5,2462 (0) | 5,0569 (0) | 5,0264 (0) | 5,4762 (1) |
| IC-Br Energia | 6,4845 (0) | 9,7381 (0) | 7,0671 (0) | 7,6498 (0) | 6,9269 (0) | 7,8655 (0) | 6,9654 (0) | 7,7966 (0) |
| IPCA-DP | 0,1380 (1) | 0,1118 (0) | 0,1062 (2) | 0,1162 (2) | 0,1013 (0) | 0,1139 (0) | 0,0890 (1) | 0,1064 (0) |
| IPCA-EX0 | 0,1786 (1) | 0,2682 (0) | 0,1983 (0) | 0,2167 (0) | 0,1996 (0) | 0,2364 (0) | 0,1628 (1) | 0,1964 (0) |
| IPCA-MA | 0,1393 (1) | 0,1100 (0) | 0,1182 (0) | 0,1285 (1) | 0,1186 (0) | 0,1163 (0) | 0,1137 (0) | 0,1068 (0) |
| IPCA-MS | 0,0875 (0) | 0,0491 (2) | 0,0604 (2) | 0,0693 (1) | 0,0674 (1) | 0,0789 (0) | 0,0504 (3) | 0,0754 (0) |
| Difusão do IPCA | 4,2368 (2) | 4,0509 (3) | 3,3890 (5) | 4,1868 (4) | 3,2948 (5) | 3,6994 (5) | 3,6850 (5) | 4,2184 (4) |
| Focus IPCA 12 meses | 0,3331 (5) | 0,1783 (7) | 0,1829 (7) | 0,1762 (8) | 0,1815 (7) | 0,1520 (8) | 0,2180 (7) | 0,2295 (5) |

### 12 meses

| Indicador | Produção | Último | Individual | Preços | Núcleos | Custos | Expectativas | Completo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Poupança | 0,6729 (9) | 0,4239 (13) | 1,6529 (2) | 1,4836 (3) | 1,6808 (0) | 1,5111 (5) | 1,9444 (4) | 1,9567 (2) |
| IPCA | 1,0179 (0) | 2,6424 (0) | 1,1948 (1) | 1,0934 (3) | 1,1923 (2) | 1,2524 (1) | 1,1583 (5) | 1,2319 (6) |
| Selic | 1,7269 (6) | 1,5326 (4) | 3,3191 (4) | 2,9123 (4) | 3,2976 (0) | 3,1676 (3) | 3,7090 (2) | 3,6971 (0) |
| CDI | 1,7269 (6) | 1,5326 (4) | 3,3181 (4) | 2,9110 (4) | 3,2971 (0) | 3,1662 (3) | 3,7249 (2) | 3,6875 (0) |
| Ibovespa | 15,8910 (0) | 45,8005 (0) | 16,0801 (0) | 15,0810 (1) | 15,6791 (1) | 16,2108 (0) | 17,3855 (0) | 16,3101 (0) |
| IDIV | 10,9669 (0) | 38,8390 (0) | 10,5534 (1) | 9,8972 (4) | 10,7118 (0) | 10,8017 (1) | 10,8277 (1) | 9,8692 (3) |
| S&P 500 BRL | 12,0320 (0) | 52,9499 (0) | 10,7216 (0) | 14,7545 (1) | 14,2700 (0) | 11,2123 (0) | 17,6878 (0) | 17,6750 (1) |
| INPC | 0,5224 (3) | 3,1784 (2) | 1,4237 (1) | 1,3287 (1) | 1,3295 (4) | 1,4499 (1) | 1,1654 (1) | 1,2098 (6) |
| IGP-M | 3,7886 (1) | 8,0297 (0) | 6,2963 (1) | 6,1292 (0) | 7,3213 (0) | 6,8664 (0) | 4,6965 (0) | 4,7950 (0) |
| IGP-DI | 3,8173 (1) | 7,8893 (0) | 6,1323 (1) | 6,1283 (0) | 7,3047 (1) | 6,5847 (0) | 5,0572 (0) | 5,1956 (0) |
| IPC-Fipe | 0,7566 (5) | 2,6094 (1) | 1,7174 (2) | 1,4602 (2) | 1,4974 (2) | 1,7308 (2) | 1,2995 (2) | 1,2973 (1) |
| INCC-M | 0,5580 (6) | 2,5891 (2) | 1,3139 (3) | 1,5432 (1) | 1,6752 (3) | 1,6318 (1) | 2,1944 (0) | 2,0664 (0) |
| IPCA-15 | 0,4261 (3) | 2,3926 (1) | 1,1667 (3) | 1,0278 (3) | 1,2415 (2) | 1,2310 (5) | 1,3603 (0) | 1,3431 (3) |
| IBC-Br | 2,3647 (0) | 35,9209 (0) | 1,7711 (1) | 1,9097 (1) | 1,8797 (0) | 1,9150 (0) | 2,6866 (0) | 3,0028 (0) |
| Desemprego PNAD | 1,0003 (0) | 0,5212 (7) | 1,9244 (1) | 1,4891 (6) | 1,4483 (6) | 1,6817 (3) | 2,6135 (6) | 2,5807 (4) |
| TR | 0,5499 (3) | 0,3994 (7) | 0,6982 (0) | 0,7014 (0) | 0,7400 (1) | 0,6827 (0) | 0,8600 (0) | 0,7915 (0) |
| Dólar PTAX | 17,2378 (0) | 21,7543 (0) | 11,1528 (0) | 11,8166 (0) | 10,9725 (0) | 10,9180 (0) | 9,2734 (0) | 11,0634 (0) |
| IC-Br | 12,1498 (1) | 37,2759 (0) | 13,5534 (0) | 14,0645 (0) | 19,1864 (0) | 14,4252 (1) | 11,0556 (0) | 12,2816 (0) |
| IC-Br Agropecuária | 16,6845 (1) | 44,0097 (0) | 18,5322 (0) | 18,9655 (0) | 22,6206 (0) | 18,9138 (0) | 13,1189 (0) | 15,5203 (0) |
| IC-Br Metal | 19,0142 (0) | 54,2610 (0) | 19,4300 (1) | 23,2360 (0) | 17,8432 (1) | 19,5198 (0) | 25,9107 (1) | 23,0890 (0) |
| IC-Br Energia | 16,3395 (0) | 53,0273 (0) | 16,0656 (2) | 18,7249 (2) | 18,6605 (0) | 20,8756 (0) | 26,3323 (0) | 23,9402 (0) |
| IPCA-DP | 0,6969 (2) | 1,8424 (0) | 1,0951 (4) | 1,0365 (3) | 1,1955 (3) | 1,0198 (5) | 1,5401 (3) | 1,5572 (3) |
| IPCA-EX0 | 0,5574 (6) | 2,4797 (1) | 1,0022 (2) | 0,9461 (6) | 1,0085 (2) | 0,9745 (4) | 2,0690 (2) | 2,0288 (3) |
| IPCA-MA | 0,5874 (2) | 1,4587 (0) | 1,0184 (3) | 0,9195 (3) | 1,0363 (4) | 1,0360 (2) | 1,2514 (0) | 1,2307 (0) |
| IPCA-MS | 0,3919 (5) | 1,0723 (2) | 0,8325 (5) | 0,7402 (6) | 0,8499 (2) | 0,8392 (3) | 1,5609 (2) | 1,5544 (1) |
| Difusão do IPCA | 2,1554 (16) | 5,2326 (4) | 2,7405 (12) | 2,3302 (14) | 2,6037 (14) | 2,5383 (14) | 4,1576 (8) | 3,8839 (9) |
| Focus IPCA 12 meses | 0,5888 (3) | 0,6487 (2) | 0,7223 (2) | 0,6906 (3) | 0,6261 (3) | 0,6993 (2) | 0,8041 (1) | 0,7104 (5) |
