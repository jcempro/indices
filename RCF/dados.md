# Dados e fronteiras

## Descoberta e procedência

O catálogo v1 DEVE distinguir produtor, canal de obtenção, referência externa, série e aprendizado. Para cada série informar caminhos reais, competência, coleta, escala, método e unidade. Ausência de recurso implica caminho nulo. A data da coleta não representa a divulgação pelo produtor nem a implantação. Somente o aprendizado ajusta modelos ao passado, inclusive os perfis resumidos em `o`. Conversão de escala, variações, estatísticas e agregações são determinísticas e independem desse ajuste.

Preservar os campos v1. Ampliar o catálogo por adição. Conferir catálogo, séries, [perfis de todas as séries disponíveis](estudos.md) e matrizes completos contra a mesma base antes de promover. Medir bytes em UTF-8 em cada montagem. Documentar ordens, arredondamento, defasagem e limites de representação sem transformar estimativas em garantias.

## Catálogo complementar da issue 1

Manter as sete séries do corte v1 sem ampliar d. Integrar as demais nos modelos, catálogo e arquivos por série. INPC e IPCA-15 usam IBGE nacional, tabelas 1736/44 e 3065/355. Desemprego PNAD 6381/4099 representa a taxa observada no trimestre móvel encerrado no mês. IBC-Br 24363 usa nível mensal sem ajuste sazonal e razão de extremos. TR SGS 226 usa o período iniciado no dia primeiro. FGV IGP-M, IGP-DI e INCC-M e IPC-Fipe usam variações mensais identificadas, confrontadas com Ipeadata. Manter dados defasados datados, sem extrapolar o mês nem truncar a janela alheia. Informar corte comum e data por série. Para IFIX, exigir série identificada e licença compatível. Não usar como substituto índice de outro ativo.

## I1–7 e I12–17 · obtenção

Para a [investigação do IFIX](../.ia.rules/state/requests/FT-001/adendo-06.md), distinguir indício de identificação e série homologada. Na pesquisa ampliada da CVM, contar referências nas 120 competências encerradas no corte da matriz, sem guardar identificadores de fundos. Arquivo ausente ou ilegível invalida a conclusão de ausência. Nomes semelhantes exigem revisão humana. Exigir retorno total em reais, 120 retornos mensais ou 121 fechamentos consecutivos, fonte e redistribuição verificadas antes da primeira inclusão. Exercitar a cobertura e o aprendizado em teste isolado sem publicar amostras sintéticas.

Adaptador versionado declara HTTPS, provedor, parâmetros, calendário, unidade, moeda, limites, licença e revisão. Hoje a coleta de origem é do produtor. Leituras concorrentes equivalentes compartilham resultado por origem, consulta, série, janela, frequência, unidade e versão. Rejeitar redirecionamento, resposta excessiva, código ou tipo inválido, prazo excedido, competência aberta em São Paulo, ordem inválida, duplicata, lacuna ou perda de precisão. Até duas retentativas transitórias espaçadas respeitando Retry-After. Conservar a evidência datada e tentar alternativa somente sob mesma metodologia homologada.

| Identificador | Regra e prova |
|---|---|
| 433 | IPCA Brasil mensal desde 1995-01. Confrontar variação com razão IBGE 1737/2266 nacional, admitindo arredondamento da fonte. Só a última divulgação pode atrasar um mês com aviso. |
| 4390 e 4391 | Selic e CDI efetivos mensais SGS desde 1995-01. Percentual dividido por 100. Meta anual não substitui observação. |
| 195 | Poupança SGS desde 2012-06, dia 1º ao próximo dia 1º. Conferir os dois extremos. Excluir aniversários intermediários. |
| ibov, idiv, sp500, ifix | [CVM, lâminas de fundos, ODbL](https://dados.cvm.gov.br/dataset/fi-doc-lamina). Variação mensal do índice de referência em BRL, sem cotas, cadastros, ETF, dividendos somados ou câmbio duplicado. Manter atribuição e licença nas derivações. IFIX indisponível até prova específica. Para retornos de níveis exigir n+1 preços ajustados contínuos. |

I2–4 e I13. Idade UTC admissível de zero até menos de 30 dias ou prazo menor do provedor. Derivação expira com o primeiro insumo. Leitura, recálculo ou falha não renovam coleta. Diferenciar ausência, nulo, zero e falha. Sem substituição silenciosa. Cache de sessão, integridade local, atualização da tela e alternativa manual pertencem ao consumidor porque dependem da execução privada.

## I10–12 e I14 · referências

Disponibilizar correção parametrizada por razão de números-índice nacionais positivos em intervalo fechado completo, com deflação e sem arredondamentos intermediários. No adaptador v1 a referência de R$ 3.000 de dezembro de 2026 só evolui após divulgação de janeiro de 2027. Política de preço, cobrança e exemplo pedagógico permanecem no consumidor. PTAX só com calendário homologado, fechamento, competência, dia e validade até a virada local. Não extrapolar nem usar média semanal. Sem evidência, manter r/p nulos. Não apagar valores anteriormente válidos para simular indisponibilidade.

Para conferir o histórico anterior a dezembro de 2021, confrontar a sequência anual do controle com uma declaração integral da CVM e seu acumulado anual no intervalo de arredondamento de meio ponto-base por entrada e no total. Exigir maioria das declarações mensais não nulas e não zeradas a até dois pontos-base e conferir a interseção em dezembro de 2021. A evidência histórica não altera o filtro incremental. [Procedimento e controles](../operacao/evidencias.md).

## I14–19 e I30 · contrato v1

`/indicadores.json` em UTF-8 compacto até 32 KiB. v=1, d com os quatro códigos SGS, b com bolsas independentes, o com perfis, s com composições, r com referência ou null, p com câmbio ou null. h é SHA-256 hexadecimal da serialização JSON sem h. HTTPS e cadeia de publicação atestam a origem. Cada série contém m (último YYYY-MM), t (coleta Unix ms), a (inteiros mensais crescentes em tempo, frações em escala 10⁶ para 195 e 10⁴ nas demais, intervalo (−1,1]), j (resumos). De 120 a 1440 meses para d, mínimo 60 para b. Preservar todo o histórico anterior, inclusive além de 120. Validar todas as janelas cobertas de 12, 36, 60 e 120. Resumo em frações, 12 decimais, nesta ordem

1. Equivalente geométrica mensal e anual, média aritmética e mediana.
2. Acumulado recente de 12 meses e diferença sobre os 12 imediatamente anteriores (null se janela 12).
3. Perda anual de poder de compra, repetição da mensal e equivalente mensal dos 12 recentes.

API unificada em `/api/v1/` com versão, origem e corte aplicáveis. `constantes.json` fixa unidades, escalas e códigos. Pelos adendos [15](../.ia.rules/state/requests/FT-001/adendo-15.md) e [16](../.ia.rules/state/requests/FT-001/adendo-16.md), `series/{id}.json` preserva na raiz os campos e valores anteriores e acrescenta somente `Machinelearning`, com `vence`, `selecao` (versão, unidade, escolha, referência e estimativas) e [desempenho mínimo](estudos.md). Identificação, origem, coleta e controle comuns ficam na raiz. O catálogo identifica o bloco pelo caminho da série com sufixo `#/Machinelearning` em `perfil`. Remover a rota separada inclusive da renovação. Preservar a leitura tradicional e a integridade das bases compactas, inclusive `o`. Resumos determinísticos e modelos mensal e anual independem do treino. Código desconhecido não gera série. Fonte indisponível não recebe zeros.
