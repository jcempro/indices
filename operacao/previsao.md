# Qual previsão melhora o resultado do Índices?

**Decisão recomendada.** Manter a API atual. Acompanhar em paralelo a última taxa da PNAD como previsão de um mês. Foi a única regra escolhida para a PNAD nas 35 decisões mensais do seletor experimental. O erro absoluto médio caiu 64,5% na primeira janela e 37,0% na seguinte. Mesmo assim, só 24 das 35 previsões ficaram dentro de 4% do observado. **Nenhuma das 16 séries alcançou a aprovação integral** com o seletor em qualquer prazo do teste principal.

**O que impede uma troca geral.** Nos 384 testes mensais, o seletor dobrou os acertos de 29 para 58. No acumulado de 12 meses, ganhou só três acertos e aumentou o erro médio em 11 séries. O prazo precisa fazer parte da escolha. Todos os números abaixo são simulações retrospectivas. O experimento não modifica `Machinelearning`, as observações ou os cálculos da API.

## Quais indicadores vale acrescentar?

[Araujo e Gaglianone (2023), apêndice A e figuras 9 a 12](https://www.sciencedirect.com/science/article/pii/S2666143823000042) partiram de **167 variáveis mensais com três defasagens**, totalizando 501 entradas. O painel inclui inflação, juros, crédito, moeda, atividade, trabalho, contas públicas, comércio exterior, clima e mercados internacionais. A importância muda com o prazo e o método. O IPC-Fipe defasado liderou três métodos para um mês. A [tabela 1 do Banco Central (2025)](https://www.bcb.gov.br/content/ri/relatorioinflacao/202512/rpm202512b6p.pdf#page=3) também destaca medidas de difusão, núcleos, energia e juros reais.

Minha ordem de teste para o IPCA considera o que já existe, a facilidade de conferência e o risco de incluir informação repetida. A prioridade abaixo é uma hipótese de pesquisa. O experimento desta página mede apenas o histórico de cada série isoladamente.

| Ordem | Conjunto | Pergunta e cuidado |
|---|---|---|
| 1 · aproveitar a API | IPC-Fipe, IPCA-15, INPC, IGP-M, IGP-DI, Selic e IBC-Br | O mês anterior de cada série melhora o IPCA sozinho? Separar previsão antes do início do mês de estimativa do mês em curso, quando o IPCA-15 já saiu. O IPC-Fipe cobre São Paulo. O IBC-Br pode sofrer revisões. |
| 2 · abrir a inflação | [Núcleo de dupla ponderação, SGS 16122](https://dadosabertos.bcb.gov.br/dataset/16122-indice-nacional-de-precos-ao-consumidor---amplo-ipca---nucleo-de-dupla-ponderacao), [difusão, SGS 21379](https://dadosabertos.bcb.gov.br/dataset/21379-indice-nacional-de-precos-ao-consumidor-amplo-ipca---indice-de-difusao), preços livres, serviços e monitorados | O movimento persiste? Quantos subitens subiram? Difusão é uma proporção. Não compor como retorno nem usar a abertura do mês a prever. |
| 3 · câmbio e custos | [Dólar PTAX de venda](https://dadosabertos.bcb.gov.br/dataset/dolar-americano-usd-todos-os-boletins-diarios), [IC-Br em reais e seus grupos](https://www.bcb.gov.br/content/indeco/indicadoresselecionados/IE-20200227.pdf#page=2) de agropecuária, metais e energia | Comparar a variação da média mensal da PTAX com a dos insumos e medir o repasse com atraso. O câmbio já afeta o IC-Br em reais. Testar cada fonte isolada antes de combiná-las. A PTAX é uma escolha local para representar o câmbio. |
| 4 · juros e demanda | Juros nominais e reais de 1, 2 e 5 anos, consumo comercial de eletricidade, produção industrial, exportações agrícolas e resultado primário/PIB | Testar principalmente em prazos mais longos. Registrar disponibilidade, revisões e direitos de redistribuição. As curvas medem condições de mercado distintas do rendimento Selic mensal. |
| 5 · ampliar só com ganho | IGP-10, IPC-Br, petróleo, alimentos, Treasuries, VIX, precipitação e índice oceânico do El Niño | Verificar se explicam episódios que os grupos anteriores não capturam. Há custos de licença, séries regionais e risco de encontrar coincidências ao testar muitas variáveis. |

**Referências para comparar desde o início.** Guardar em separado a [mediana das expectativas Focus](https://dadosabertos.bcb.gov.br/dataset/expectativas-mercado) e, onde houver histórico autorizado e prazos compatíveis, a inflação implícita nos preços de mercado (BEI). O BCB divulga as estatísticas das expectativas dos participantes. A inflação efetiva continua sendo apurada pelo IBGE. Usar a data de publicação de cada levantamento e o mesmo mês-alvo. Uma estimativa para o ano civil e outra para os próximos 12 meses podem cobrir períodos diferentes. A inflação implícita também incorpora prêmios de risco.

## O que a literatura sustenta

| Evidência | Utilidade | Limite para esta API |
|---|---|---|
| [Araujo e Gaglianone, Latin American Journal of Central Banking, 2023](https://doi.org/10.1016/j.latcb.2023.100087) · [versão de trabalho no BCB](https://www.bcb.gov.br/content/publicacoes/WorkingPaperSeries/wps561.pdf) | Artigo empírico brasileiro, 50 métodos e 92 previsões mensais fora da amostra de ajuste. Compara regressões, árvores, combinações e especialistas. É a evidência mais próxima para o IPCA. | O painel é muito maior. O critério quadrático dá peso maior a erros grandes. Um bom resultado no IPCA não valida bolsa, atividade ou desemprego. |
| [Banco Central, Relatório de Política Monetária, dezembro de 2025, tabelas 2 e 3](https://www.bcb.gov.br/content/ri/relatorioinflacao/202512/rpm202512b6p.pdf#page=4) | A inclusão da BEI reduziu o erro quadrático médio mensal de 0,293 para 0,116 em um mês, ante 0,115 do Focus. Em 12 meses, com ou sem BEI, foi 0,374 ante 0,379 do Focus. | Atualização institucional da mesma linha de pesquisa. A tabela prevê a taxa mensal em diferentes horizontes. Aqui o alvo de 12 meses agrega o bloco inteiro. Não comparar os valores diretamente. |
| [Tashman, 2000](https://doi.org/10.1016/S0169-2070(00)00065-0) e [Gneiting, 2011](https://arxiv.org/abs/0912.0902) | Revisão metodológica sobre origens móveis e análise teórica sobre a relação entre perda e objetivo. Fundamentam testar no tempo e separar magnitude de erro de contagem de acertos. | Não prescrevem os cortes de 4% ou 10%. As duas decisões são locais. |
| [Hyndman e Athanasopoulos, 3ª edição](https://otexts.com/fpp3/), [Hoerl e Kennard, 1970](https://doi.org/10.1080/00401706.1970.10488634) e [Wang et al., 2023](https://doi.org/10.1016/j.ijforecast.2022.11.005) | Livro de referência para métodos simples, trabalho original sobre regressão ridge e revisão de combinações. Oferecem alternativas reproduzíveis de baixo custo. | A literatura sustenta as técnicas. Os pesos, atributos e parâmetros usados aqui precisam passar pelo teste local. |
| [Xu e Xie, ICML 2021](https://proceedings.mlr.press/v139/xu21h.html) | O EnbPI usa modelos em conjunto e resíduos para formar intervalos de previsão em séries dependentes. Pode ser útil quando a volatilidade muda. | Resultados de cobertura dependem de hipóteses. O custo inclui ajustar vários modelos. O estudo local testa só um quantil móvel dos erros. |
| [Goyal e Welch, NBER](https://www.nber.org/papers/w10483) | A dificuldade de superar uma referência simples fora da amostra justifica exigir comparação antes de adotar previsões de bolsa. | O estudo trata de prêmio de ações nos EUA. A evidência é indireta para retornos em reais. |

## Como foi feito o teste

Os [parâmetros](../config/previsao.json) foram fixados na [revisão 19c9261](https://github.com/jcempro/indices/commit/19c9261) antes do ensaio. Para cada uma das 16 séries disponíveis, a cada mês de decisão, refizemos a seleção de produção e as alternativas com o trecho já observado. O IFIX aguarda [fonte e direitos confirmados](https://github.com/jcempro/indices/issues/1).

- **Principal.** 24 decisões por série, de dezembro de 2023 a novembro de 2025, em 1 e 12 meses. Para PNAD e IBC-Br, de novembro de 2023 a outubro de 2025. A origem é o último mês conhecido da simulação.
- **Verificação mensal posterior.** Mais 11 decisões por série, de dezembro de 2025 a outubro de 2026, um mês antes para PNAD e IBC-Br. Parâmetros fixos, seleção atualizada ao encerrar cada resultado. É um segundo recorte temporal dos dados já existentes. Os alvos anuais do teste principal também usam parte desses meses.
- **Treino.** Pelo menos 60 meses de histórico. Uma previsão emitida na origem j, para prazo h, só pode ajudar a decidir em i quando j + h ≤ i. O teste separa os dados por competência. Não reconstrói o histórico exato das versões e datas de publicação, o que limita sua validade em tempo real.
- **Alvo.** Compomos os retornos em log e revertemos para a taxa acumulada. No IBC-Br usamos razões entre níveis. Na PNAD usamos a média das taxas observadas no período. O erro em pontos percentuais (p.p.) é previsão menos observado. MAE é a média dos módulos desses erros. Viés é sua média com sinal.
- **Acerto.** O erro absoluto deve ser no máximo 4% do módulo do observado. Para 0,50% a tolerância é 0,02 p.p. Para zero, só zero acerta. O critério fica especialmente exigente perto de zero. A aprovação requer todos os acertos no prazo. Não há garantia estatística associada ao limite.

### Métodos e custos

A [regra atual](../motor/selecao.ts) compara janelas de 12, 36, 60 e 120 meses e candidatos gerais e especializados. A mesma escolha precisa funcionar nos dois prazos. A referência é a base daquela seleção, recalculada a cada origem. Os [candidatos experimentais](../motor/previsao.ts) compartilham o mesmo procedimento entre indicadores.

| Método | Como prevê | Vantagem e risco |
|---|---|---|
| Último | Mantém o último valor por todo o horizonte. | Custo constante. Reage rápido e propaga choques por 12 meses. |
| Sazonal | Repete os meses correspondentes do ano anterior. | Recupera padrões anuais com até 12 consultas, inclusive eventos excepcionais. |
| Suave | Suavização exponencial simples com peso 0,3 no valor novo, iniciada no primeiro dado. | Uma atualização por observação. Pode atrasar em mudanças de regime. |
| Ridge | Até 120 exemplos encerrados por prazo. Usa defasagens 1, 2 e 12 e médias de 3 e 12 meses, padronizadas no treino. Ajusta a média futura em log, ou em nível na PNAD, por erro quadrático médio mais 0,1 vezes a soma dos quadrados dos coeficientes. Intercepto livre. | Resolve um sistema de cinco variáveis. A regularização estabiliza atributos correlacionados. A relação linear pode perder quebras e a perda de treino difere do MAE. |
| Média | Combina em partes iguais suave, sazonal e ridge após converter para a unidade final. | Dilui erros específicos e também carrega métodos fracos. |
| Seletor | Em cada prazo compara os últimos 12 a 24 resultados encerrados. Troca pela alternativa de menor MAE quando reduz o MAE em pelo menos 10% e preserva ou aumenta os acertos passados. Sem candidata, mantém produção. | Adapta o método ao indicador. Escolher entre cinco opções em uma janela curta amplifica oscilações. Não incorpora todos os vetos da produção. |

## Resultados

Em cada célula, **acertos · ganho mediano de MAE · séries melhores/piores**. O ganho por indicador é 100 × (1 − MAE do método / MAE da produção). Valores positivos indicam redução de erro. A mediana dá o mesmo peso a cada série. Empates completam o total de 16.

| Método | 1 mês | 12 meses | 1 mês posterior |
|---|---:|---:|---:|
| Produção | 29 / 384 · 0,0% · 0/0 | 43 / 384 · 0,0% · 0/0 | 23 / 176 · 0,0% · 0/0 |
| Referência | 21 / 384 · -2,1% · 1/10 | 40 / 384 · -0,3% · 3/8 | 22 / 176 · 0,0% · 5/5 |
| Último | 53 / 384 · -15,6% · 6/10 | 41 / 384 · -173,9% · 5/11 | 29 / 176 · -21,4% · 4/12 |
| Sazonal | 12 / 384 · -74,7% · 1/15 | 30 / 384 · -39,6% · 3/12 | 24 / 176 · -7,5% · 7/9 |
| Suave | 50 / 384 · -2,9% · 7/9 | 37 / 384 · -73,3% · 5/11 | 26 / 176 · -6,0% · 6/10 |
| Ridge | 42 / 384 · 5,7% · 10/6 | 40 / 384 · -36,2% · 5/11 | 34 / 176 · 5,1% · 11/5 |
| Média | 32 / 384 · 0,9% · 9/7 | 29 / 384 · -30,3% · 5/11 | 22 / 176 · 11,0% · 13/3 |
| Seletor | 58 / 384 · 6,9% · 9/5 | 46 / 384 · -30,0% · 5/11 | 38 / 176 · 0,0% · 6/4 |

A regressão ridge reduziu o MAE em 10 séries no mês e em 11 no período posterior. A média reduziu o MAE em 13 séries recentes, embora tenha acertado menos vezes que a produção. A repetição do último mês, forte na PNAD, piorou 11 séries em 12 meses. Selecionar só pela quantidade de acertos esconderia parte dessas perdas.

### Produção e seletor lado a lado

Cada célula mostra **MAE em p.p. (acertos)**, na ordem produção → seletor. Os cálculos precedem o arredondamento.

| Indicador | 1 mês | 12 meses | 1 mês posterior |
|---|---:|---:|---:|
| Poupança | 0,0432 (10) → 0,0313 (13) | 0,6729 (9) → 0,8805 (6) | 0,0130 (9) → 0,0138 (9) |
| IPCA | 0,2080 (1) → 0,2323 (0) | 1,0179 (0) → 0,8823 (3) | 0,2779 (1) → 0,2608 (1) |
| Selic | 0,1056 (4) → 0,0819 (6) | 1,7269 (6) → 2,2789 (4) | 0,0717 (2) → 0,0672 (6) |
| CDI | 0,1056 (4) → 0,0819 (6) | 1,7269 (6) → 2,2892 (4) | 0,0717 (2) → 0,0673 (6) |
| Ibovespa | 3,1707 (0) → 2,9854 (0) | 15,8910 (0) → 15,9882 (3) | 4,7117 (0) → 4,7117 (0) |
| IDIV | 2,5092 (0) → 2,5092 (0) | 10,9669 (0) → 8,8302 (3) | 4,6466 (0) → 4,6466 (0) |
| S&P 500 BRL | 3,5253 (1) → 3,5253 (1) | 12,0320 (0) → 17,5877 (0) | 3,4279 (0) → 3,4279 (0) |
| INPC | 0,2455 (0) → 0,2602 (3) | 0,5224 (3) → 0,7010 (4) | 0,3067 (1) → 0,3211 (1) |
| IGP-M | 0,5386 (1) → 0,4959 (1) | 3,7886 (1) → 4,8815 (0) | 1,0317 (0) → 1,0317 (0) |
| IGP-DI | 0,5320 (0) → 0,5362 (0) | 3,8173 (1) → 4,9297 (0) | 1,0153 (0) → 1,0153 (0) |
| IPC-Fipe | 0,2085 (0) → 0,2165 (2) | 0,7566 (5) → 1,5953 (1) | 0,1747 (1) → 0,1859 (1) |
| INCC-M | 0,2012 (2) → 0,1726 (1) | 0,5580 (6) → 1,5680 (3) | 0,2308 (0) → 0,2308 (0) |
| IPCA-15 | 0,1940 (0) → 0,2086 (0) | 0,4261 (3) → 0,6804 (3) | 0,2821 (1) → 0,2983 (1) |
| IBC-Br | 2,7639 (0) → 1,9219 (0) | 2,3647 (0) → 2,3516 (0) | 2,3648 (0) → 1,5338 (0) |
| Desemprego PNAD | 0,5993 (5) → 0,2125 (17) | 1,0003 (0) → 0,5212 (7) | 0,3030 (4) → 0,1909 (7) |
| TR | 0,0391 (1) → 0,0258 (8) | 0,5499 (3) → 0,4355 (5) | 0,0311 (2) → 0,0137 (6) |

### Estabilidade, erros grandes e intervalos

- No mês, o seletor mudou a regra em 277 das 384 decisões. Teve erro menor em 173, igual em 108 e maior em 103. O pior erro aumentou em quatro séries. O percentil 90 dos erros absolutos reunidos caiu de 3,36 para 2,80 p.p. Na janela recente o ganho mediano foi zero, com seis empates.
- Em 12 meses, o percentil 90 subiu de 8,54 para 10,47 p.p. O maior erro aumentou em oito séries. O MAE do INCC-M cresceu 181%. As janelas vizinhas compartilham 11 meses. Para verificar a sensibilidade, formamos 12 grupos, cada um com duas origens distantes 12 meses por indicador. Só dois grupos tiveram ganho mediano positivo. O resultado variou de −75,1% a +17,7%. Dois blocos por grupo são insuficientes para concluir estabilidade.
- Para estimar incerteza, usamos uma faixa simétrica em torno da previsão do seletor com raio igual ao erro absoluto de ordem ⌈0,8 × n⌉ entre os últimos 12 a 24 erros encerrados. Cobriu 321/384 (83,6%) no mês, 134/176 (76,1%) no recorte posterior e 364/384 (94,8%) em 12 meses. A largura média anual chegou a 74,83 p.p. no S&P 500 BRL. Uma faixa larga pode cobrir quase tudo e orientar pouco. Não publicar essa cobertura como confiança individual.
- Há dependência entre indicadores, especialmente Selic e CDI. Os 944 casos por método representam recortes de 16 históricos. Não são 944 experimentos independentes. A comparação é exploratória, com várias tentativas simultâneas e sem inferência de significância.

## Proposta para a próxima versão

1. **Começar pela PNAD mensal em paralelo.** A [metodologia do IBGE](https://www.ibge.gov.br/biblioteca/visualizacao/livros/liv102083_notas_tecnicas.pdf#page=70) explica por que trimestres móveis consecutivos compartilham dois meses. Isso favorece a persistência e limita a independência dos acertos. O viés caiu de +0,579 para +0,096 p.p. e o pior erro de 1,058 para 0,400 p.p. Na janela posterior, o viés caiu de +0,226 para +0,009 p.p. e o pior erro de 0,942 para 0,400 p.p. A vantagem é descritiva e a escolha deste piloto veio depois de observar os resultados.
2. **Tratar prazo e indicador separadamente.** Manter a regra atual como opção de retorno. Para TR, Selic e CDI houve ganhos mensais nas duas janelas, com aumento do pior erro recente. No IBC-Br caiu o MAE sem nenhum acerto mensal. Para o IPCA, o seletor aumentou o MAE mensal em 11,7% no primeiro período. Testar os blocos de variáveis propostos acima, um por vez e também retirando cada bloco da combinação. Comparar ridge, média e um modelo especializado com os mesmos dados disponíveis na data. Só depois avaliar árvores e combinações mais caras.
3. **Registrar cada previsão antes do resultado.** Congelar data e hora, versões das entradas, data de divulgação, unidade, alvo, prazo, método e valor previsto. Avaliar contra a primeira divulgação e separar as revisões. Sem data de disponibilidade verificável, excluir a entrada do teste em tempo real. Manter o histórico observado independente das estimativas.
4. **Decidir em dados novos.** Proponho revisar o piloto após 12 novas divulgações mensais e confirmar em outras 12 sem reajustar parâmetros. Exigir em ambos os blocos redução de MAE de pelo menos 10%, sem perda de acertos nem piora de viés absoluto, pior erro, frequência ou magnitude média das superestimativas. Trata-se de uma barreira operacional conservadora. O campo de aprovação continua exigindo 100% dos acertos a 4%. Se os critérios de troca falharem, preservar o modelo ativo. Em 12 meses, ampliar o histórico de blocos sem sobreposição antes de reconsiderar a troca.
5. **Manter a API enxuta.** Só após validação, permitir vencedores distintos por prazo dentro de `Machinelearning`. Preservar a medição contra a regra anterior e a referência, registrar trocas e reverter ao controle quando houver deterioração. Não apresentar como confiável uma previsão que apenas ganhou de um controle fraco.

## Reprodução

Na árvore da revisão deste estudo, com Node.js 24 e os [dados da edição](../dados), execute os comandos abaixo. Escolha um arquivo de saída inexistente.

```sh
node --test tests/previsao.test.ts
node scripts/estudos.ts --previsao __tmp__previsao.json
```

O JSON contém as origens com observação, previsão de cada método, escolha e raio, além dos resumos por série e das 12 fases anuais. Em `origens`, a PNAD está em percentual e as demais séries em fração. Em `avaliacoes`, MAE, viés, máximo e largura estão em p.p. Os [testes](../tests/previsao.test.ts) conferem os controles no IPCA, IBC-Br e PNAD e alteram o futuro de uma série artificial para verificar que as previsões anteriores permanecem idênticas.

Uma execução local em Node.js 24.24 levou cerca de 14 segundos, incluindo os controles. O arquivo ocupa 366.462 bytes e não integra a distribuição. Duas execuções geraram o mesmo SHA-256. Para recuperar os dados após atualizações semanais, use os arquivos na [revisão dos parâmetros](https://github.com/jcempro/indices/tree/19c9261/dados).

| Controle | Valor |
|---|---|
| Consolidado | `88c1cd572daf6c26b212c0be2237d6fc4cdeb9c560d57ecd1dd280aeca6799eb` |
| Complementares | `158f4d57faba715495e9a710cb27d2dfbed51e7a964c27d61a94680a86bcfb88` |
| Saída | `5ca18d16a437df5374d5f907ea0e636a0bf586df73e925e80acd9348fa638a93` |
