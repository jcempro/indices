# Verificação da distribuição de 22/12/2026

[Site](https://indices.jcem.pro/) · [Contrato](../RCF.md) · [Fonte de implantação](https://github.com/jcempro/indices/tree/dacf653bbea1a745164cee4e1b111e6bf7b89f43) · [Primeira publicação](https://github.com/jcempro/indices/commit/c880fa211fa90ec0b8a60f20ba3932a58595f2fa) · [Atualização](https://github.com/jcempro/indices/commit/2769f9b12739f37fce195f0f753d662821574ebb)

## Evidência da FT-001

- [Ensaio](https://github.com/jcempro/indices/actions/runs/51176284070), [implantação inicial](https://github.com/jcempro/indices/actions/runs/51176275325), [renovação](https://github.com/jcempro/indices/actions/runs/51176632290), [implantação do Pages](https://github.com/jcempro/indices/actions/runs/51176765981) e [repetição sem commit](https://github.com/jcempro/indices/actions/runs/51177125749) passaram. A primeira sincronização do ambiente Linux afetou somente estilo.css e lab.js devido às versões de esbuild e Preact no lock. A comparação dos bytes Git deve evitar a conversão CRLF local.
- Conferidas as 39 rotas de conteúdo por HTTPS em duas publicações. As 30 respostas JSON retornaram CORS *. Laboratório e demonstração testados no Chrome em 320, 390, 768 e 1280 px, com JavaScript e sem ele. Leitura do consolidado e da TR validada em documento local do Chrome com origem consumidora simulada, sem credenciais. Conferir ainda as políticas da aplicação real.
- [Consolidado v1](https://indices.jcem.pro/indicadores.json) de novembro de 2026 com 12.046 bytes. h = `c4e7e5518a9ba9e69e94ca900db036da9eab032cceb9abfaee60c2bc1d149576`. SHA-256 dos bytes completos = `494f2aaa7d27e0d9d9fabad45641e72af12b65a795b90b2b5a00aabafef71da9`. O validador do consumidor aprovou os downloads do mesmo corte. Inclui 1.683 observações, 28 resumos, 28 perfis e quatro composições. r e p nulos nas duas origens. Não há calendário aprovado de câmbio nem competência encerrada de janeiro de 2027.
- [Catálogo](https://indices.jcem.pro/api/v1/constantes.json), [observações](https://indices.jcem.pro/api/v1/series/433.json), [aprendizado](https://indices.jcem.pro/api/v1/aprendizado/433.json), [matriz mensal](https://indices.jcem.pro/api/v1/mensal.json) e [anual](https://indices.jcem.pro/api/v1/anual.json). 16 de 17 séries, IBC-Br e PNAD até outubro, demais até novembro. IFIX sem série homologada. Não extrapolar uma declaração de outra carteira.
- TR em [dist/indices.json](https://indices.jcem.pro/dist/indices.json) de 1,93% reproduzida pelo método versionado de 45447ad. O [arquivo de controle](https://indices.jcem.pro/dist/indices-v1.json) de 17/12 permanece disponível. Conferidos cliente Node, consulta direta com Worker, cache, limpeza, resposta 503 e recuperação sem Worker.
- Simulação local contra a versão c880fa2 lida do Git. HTTP 503, alteração de byte e truncamento do pacote ativo acionaram recuperação do controle. A versão anterior foi revalidada quanto a histórico, integridade, prazo e equivalência. Nenhuma reversão destrutiva do ambiente público. A prova do plano e a substituição do produtor competem ao consumidor.

## Reprodução histórica

Executar `node --use-system-ca scripts/auditar.ts` com Node 24 e Python 3.10+. A coleta registra URLs e impressões SHA-256 dos arquivos de origem. A [lista de respostas](fontes-20261222.json) preserva os controles da conferência. Diferenças de ZIP exigem comparar observações, pois a fonte pode revisar o arquivo.

Conferidos 383 meses de IPCA com SGS e IBGE, 383 de Selic, 383 de CDI, 174 de poupança e 120 por índice de bolsa. Para dezembro de 2016 a novembro de 2026 combinar o [acervo histórico](https://dados.cvm.gov.br/dados/FI/DOC/LAMINA/DADOS/HIST/) e o [mensal](https://dados.cvm.gov.br/dados/FI/DOC/LAMINA/DADOS/) da CVM sob [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). No IDIV, a regra semanal isolada não confirmou 26 meses. Para 2018, 2020 e 2021, a sequência integral do controle aparece numa declaração de 12 retornos e é compatível com o próprio acumulado anual dentro do intervalo de arredondamento. Cada mês também obteve maioria a até dois pontos-base entre declarações não zeradas. Interseção conferida em dezembro de 2021. Esse procedimento verifica um controle existente e não autoriza sintetizar uma sequência em falta. Os índices de bolsa são referências reportadas à CVM, sem certificação independente da bolsa.

## Verificação de 26/12/2026 · FT-001 e FT-002

- A [execução de testes de dev](https://github.com/jcempro/indices/actions/runs/52033018304) aprovou os contratos e os clientes sem promoção. Node 24.24.0 local, 23 testes antes e 28 depois. A cópia isolada com o lock da CI passou nos 26 testes versionados. Os dois adicionais locais são de trabalho anterior. A auditoria independente do Localworker aguardou na fila e foi cancelada sem execução. Conferência direta e execução real dos jobs sustentam a evidência.
- O build usa dados de main d536554 de 24/12. Mesmos valores, competências e perfis da base de 22/12. O ensaio de atualização com provedores reais revalidou as 16 séries separadamente. A auditoria repetiu a conferência de 1.683 observações do consolidado sem divergências. Nas lâminas de dezembro de 2016 a 2025 e novembro de 2026 não houve referência IFIX. IMOB e IMOB11 não substituem IFIX. A [descrição do índice](https://www.b3.com.br/pt_br/market-data-e-indices/indices/indices-de-segmentos-e-setoriais/indice-de-fundos-de-investimentos-imobiliarios-ifix.htm) permite identificar a metodologia. A página de [cotações históricas](https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/historico/mercado-a-vista/cotacoes-historicas/) veda coleta automatizada. Não se obteve uma API gratuita que comprove origem, 120 retornos e redistribuição.
- 16 séries, 16 perfis e 64 janelas. 15 sinais aprovados pelos critérios históricos, sem inferência de desempenho futuro. Os nove perfis novos somam 25.003 bytes e só são baixados por solicitação. Os sete perfis anteriores, as observações, o consolidado de 12.046 bytes, as matrizes de 16.606 e 7.970 bytes e os clientes da TR ficaram idênticos. Os dois calendários defasados são IBC-Br e PNAD, até outubro. Demais séries até novembro.
- Comparação de builds isolados com Preact 10.29.8 e esbuild 0.25.12. HTML, CSS e laboratório somavam 12.145 bytes em gzip local e passaram a 13.829. A diferença cobre os vínculos, textos e acessibilidade. O catálogo separado passou de 749 para 1.268 bytes comprimidos. Sem nova dependência, requisição da página ou custo de aprendizado no navegador. As medidas usam gzipSync por arquivo e não representam latência de rede.
- A figura do pedido mostrava JSON e traços em Modelo. Todos os 16 itens passaram a oferecer série, Fonte e Aprendizado. Conferidos 17 destinos externos com HTTP 200, inclusive a metodologia do IFIX. Chrome 159, larguras 320, 390, 768, 1280 e 1440, dois temas, densidade 2 em 390, fonte a 125% em 320. Sem transbordamento horizontal. Conferidos teclado, foco, nomes na árvore de acessibilidade, mudança de série, 120 meses, gráfico, falha de integridade e acesso sem JavaScript. Sem ensaio humano com leitor de tela.
- A [comparação das alternativas](alternativas.md) mantém Preact, controles nativos, SVG e compilação local. A rota RCF mantém o índice e os três módulos. O acréscimo documenta requisitos novos sem criar outro percurso de leitura. O estado das issues permanece vinculado às frentes até aceite. A prova de planos em I30 depende do consumidor.

### Publicação e ensaio

[Revisão de desenvolvimento bacdce2](https://github.com/jcempro/indices/commit/bacdce213654f10a130759ee47287fcf3cc4779f) com [testes aprovados](https://github.com/jcempro/indices/actions/runs/52033336261). A [implantação do Pages](https://github.com/jcempro/indices/actions/runs/52033545123) publicou [7dd39de](https://github.com/jcempro/indices/commit/7dd39def7a5664a43bba7b1176dbc0d540236735) após conferir árvore e pai da branch candidata. O novo ensaio de promoção produziu a mesma árvore acbdc05d e nenhum commit.

Conferidas 49 respostas HTTPS byte a byte, contando a raiz e index.html. Os 39 arquivos JSON devolveram CORS. O exemplo do README retornou IPCA de 0,36% em novembro de 2026. No Chrome, a página pública exibiu 16 perfis, a PNAD em 120 meses e a leitura de seu perfil em outra origem. O [ensaio manual de renovação](https://github.com/jcempro/indices/actions/runs/52033708268) executou as coletas, 26 testes, clientes e montagem dos 54 arquivos. O job de publicação foi omitido pelo modo de ensaio.

### Renovação pública e encerramento da issue #2 · 26/12/2026

A [issue #2 foi encerrada com as evidências de validação](https://github.com/jcempro/indices/issues/2#issuecomment-8107955533). A [renovação em produção](https://github.com/jcempro/indices/actions/runs/52034249941) executou 26 testes na revisão aprovada bacdce2 e montou 54 arquivos. A [implantação do Pages](https://github.com/jcempro/indices/actions/runs/52034320495) publicou [eb2e321](https://github.com/jcempro/indices/commit/eb2e3213b260f405a9ca37b81bc3e491b9d6c0a8). As 49 respostas HTTPS conferidas, incluindo a raiz, coincidiram byte a byte com a revisão. Os 39 JSONs permitiram leitura entre origens. O exemplo do README retornou o IPCA de novembro de 2026, 0,36%, após o relógio local alcançar o horário da coleta.

A [investigação da issue #1](ifix.md) ampliou a busca para 120 arquivos e 444.823 registros da CVM. O teste isolado de 78f3e60 passou com os demais 28 testes locais, dois deles preexistentes fora do Git. A auditoria regular confirmou novamente 1.683 observações sem divergência, incluindo 383 competências de IPCA também verificadas no IBGE após uma primeira tentativa expirar. A auditoria adicional e os dados sintéticos de teste ficam em desenvolvimento, sem alterar o site ou a coleta publicada.

### Aprendizado e desempenho · 27/12/2026

Com as bases públicas de eb2e321, foram refeitas 24 decisões por indicador. No IBC-Br e na PNAD, de novembro de 2023 a outubro de 2025. Nos demais, de dezembro de 2023 a novembro de 2025. A última decisão de cada grupo tem 12 meses observados até outubro ou novembro de 2026. A cada decisão, as últimas 12 competências necessárias ao cálculo dos erros de seleção já tinham de estar encerradas. Os resultados se referem à série histórica disponível, com sobreposição dos alvos, sem reconstrução das datas de divulgação ou de cada revisão original.

| Prazo | MAE menor | Igual | Maior | Maior redução relativa | Maior aumento relativo |
|---|---:|---:|---:|---|---|
| 1 mês | 10 | 5 | 1 | Poupança, 20,4% | S&P 500 BRL, 1,3% |
| 12 meses | 8 | 5 | 3 | Poupança, 13,3% | INCC-M, 18,2% |

A comparação acima mede a regra de escolha contra a referência histórica de cada decisão. No corte atual, o modelo geral venceu para Selic, CDI, IGP-M, IGP-DI e IPC-Fipe. A média exponencial venceu para a poupança. A referência prevaleceu nos outros dez indicadores. A referência e os ajustes são avaliados nas mesmas datas. A seleção preserva os vetos descritos em [Estudos](../RCF/estudos.md). O resultado é experimental e pode mudar em cada atualização.

Os [testes da seleção](../tests/selecao.test.ts) recalculam as 24 decisões com históricos truncados para poupança, IGP-M e PNAD, conferem as métricas e exercitam empates, ausência de cobertura e consistência do relatório. Os 33 testes locais incluem dois testes preexistentes fora da suíte versionada. A montagem isolada preservou todos os campos anteriores dos 16 perfis, as 16 séries, os consolidados, as matrizes e os clientes. Os novos campos de seleção somaram 39.290 bytes em JSON compacto, distribuídos pelos 16 perfis individuais e baixados apenas sob demanda. A página continua sem treinar no navegador.

Chrome 159 com 320, 390, 768, 800 e 1280 pixels CSS, nos dois temas ao longo do ensaio. Conferidos zoom de fonte de 125% em 320, abertura por teclado, ausência de transbordamento horizontal, tabela sem JavaScript e os dois exemplos de consumo. A leitura do IPCA retornou 0,36% em novembro de 2026. O exemplo da poupança retornou uma estimativa experimental de 8,19% em 12 meses.

A [validação da fonte cdce03f](https://github.com/jcempro/indices/actions/runs/52140762528) e a [implantação de 102f3e5](https://github.com/jcempro/indices/actions/runs/52140926843) passaram. A conferência em produção incluiu a raiz e index.html, 49 respostas idênticas à montagem isolada e 39 JSONs com CORS. Os dois exemplos e o teste de navegação também passaram no domínio público.

## Procedência, comparativos e certificação · adendos 10 a 14

A [fonte 99de653](https://github.com/jcempro/indices/actions/runs/52151967582) preserva a API publicada em 102f3e5. Conferência da árvore de c8d81af contra a anterior sem diferenças em api, indicadores.json, dist ou assets. Em RCF/distribuicao.md, de 4.724 a 6.642 bytes (aproximadamente 480 tokens adicionais a quatro bytes por token), só foram inseridas as obrigações de apresentação e aceite, na mesma leitura. Métodos e dados permanecem nas folhas existentes.

No IPCA de novembro de 2026, 0,36% observado. A soma das 12 taxas foi 4,72%, com média mensal de 0,3933% após arredondamento. A estimativa do mês seguinte foi 0,3928%. A alteração isolada da previsão preservou observação e média. Uma média divergente interrompeu a geração no teste. A validação local passou em 36 testes, incluindo dois preexistentes fora da suíte versionada. Clientes legado e Worker conferidos na montagem isolada.

Os testes compararam os pontos de 14 curvas em janelas de 12, 36, 60 e 120 meses com a soma de log-retornos convertida de volta, tolerância absoluta de 1e-10. Verificaram defasagem, interseção insuficiente e série ausente. No navegador, conferidas as 16 opções individuais, a PNAD, as três categorias, períodos, destaque e leitura por teclado. PNAD e IBC-Br continuam individuais porque medem grandezas distintas.

O [selo CPA](https://www.livra.me/assets/anbima-cpa-Btwk11eP.svg) usado pelo Livra.me foi conferido como SVG estático e servido localmente. A [consulta pessoal no ANBIMA Edu](https://anbimaedu.com.br/consulta-certificado?idCertificado=44283596-9957-41ea-9b09-07396d7808c3) indicou situação ativa em 27/12/2026. A validade permanece na fonte.

A [implantação de c8d81af](https://github.com/jcempro/indices/actions/runs/52152192688) passou. Em produção, 50 respostas HTTPS idênticas à montagem e 39 JSONs com CORS. Exemplos do guia executados. Conferidos tema claro e escuro, 320, 390, 768, 800 e 1280 pixels CSS, fonte a 125% em 320, leitura estática sem JavaScript e abertura da consulta em nova aba sem acesso à aba de origem.

## Série unificada e tolerância relativa · adendos 15 a 21

Na [fonte 85dc9cd](https://github.com/jcempro/indices/actions/runs/52153787808), 38 testes locais passaram, incluindo dois preexistentes fora do conjunto versionado. O ensaio isolado conferiu o Worker e o cliente Node. Em relação a c8d81af, a remoção apenas de Machinelearning em cada uma das 16 respostas reproduziu integralmente o objeto histórico anterior. O consolidado com o resumo o, o complemento, as matrizes, o gráfico e os clientes ficaram idênticos. Conferidos vencimento, escolha, referência, unidade, projeções e MAEs contra cada perfil anterior. A versão unificada não serve a rota de perfis.

| JSON sem compressão | Antes em bytes | Depois em bytes |
|---|---:|---:|
| Séries e aprendizado | 97.147 | 22.482 |
| Catálogo | 7.162 | 9.792 |
| Total | 104.309 | 32.274 |

As séries antes sem aprendizado ocupavam 13.680 bytes. O aumento para quem só lê o histórico individual foi de 8.802 bytes no conjunto. A consulta completa usa um GET por série. O catálogo agrega desempenho sem replicar previsões ou diagnósticos de treino. Foram atualizadas as mesmas duas folhas de contrato RCF/dados.md e RCF/estudos.md, de 15.446 para 17.498 bytes (aproximadamente 513 tokens adicionais a quatro bytes por token), para substituir a separação das rotas e tornar o teste reproduzível.

A tolerância relativa de 4% admite um passo de 0,01 ponto percentual na apresentação de 0,25%. Com 2%, o mesmo passo já excede a faixa. A regra continua estrita para taxas baixas e exige coincidência exata no zero. É uma escolha do projeto para erro de previsão. O [guia de erros amostrais do IBGE](https://www.ibge.gov.br/biblioteca/visualizacao/livros/liv101898.pdf) trata da precisão de estimativas de pesquisas.

| Prazo | Decisões nas 16 séries | Acertos a 2% | Acertos a 4% | Séries aprovadas a 4% |
|---|---:|---:|---:|---:|
| 1 mês | 384 | 12 | 29 | 0 |
| 12 meses | 384 | 21 | 43 | 0 |

Os dois ensaios usam as mesmas 24 decisões por série. MAE e ganho inalterados nos 32 pares de indicador e prazo. Aprovação exige todos os erros do prazo dentro do limite. A poupança atingiu 10 de 24 e 9 de 24. A sobreposição dos períodos e as revisões das séries limitam a extrapolação. As contagens descrevem o passado.

[Pages 7c23c69](https://github.com/jcempro/indices/actions/runs/52153989154) verificado em produção. As 34 respostas HTTPS coincidiram com a montagem e os 23 JSONs responderam com CORS. As 16 rotas antigas retornaram 404. Em Chrome, os exemplos retornaram IPCA de 0,36%, média de 0,3933% e estimativa de 8,19% da poupança em 12 meses com 9 acertos e 15 erros. Conferidas as métricas do catálogo contra o arquivo da série, as 32 contagens na tabela, a navegação por teclado, temas, telas de 320 a 1280 pixels e leitura sem JavaScript.

## Autoria e atribuições · adendo 22

Na [fonte 9df2b10](https://github.com/jcempro/indices/actions/runs/52154595536), a inspeção das entradas do esbuild identificou Preact, hooks e JSX runtime do mesmo pacote. A montagem isolada usa Preact 10.29.8, incorpora o aviso MIT do pacote e preserva a consulta da CPA no ANBIMA Edu. Conferidos o [link do autor](https://www.jeancarloem.com), repositório, licença MPL 2.0, arquivo ZIP, fontes de dados, ODbL, Livra.me e Preact. Os 38 testes locais, o Worker e o cliente Node passaram. Em RCF/distribuicao.md, uma inserção de 352 bytes, cerca de 88 tokens a quatro bytes por token, complementa o aceite anterior na mesma folha.

A [implantação 7fbf6d9](https://github.com/jcempro/indices/actions/runs/52154798250) conservou todos os JSONs, os clientes e lab.js. Conferidas 34 respostas HTTPS e CORS de 23 JSONs. No Chrome, testados os links no Sobre, o foco por teclado, a abertura e o fechamento da licença MIT com e sem JavaScript, ambos os temas, 320 a 1280 pixels e ampliação de texto a 125%.

## Estudo de previsão e referências · adendos 23 a 25

[Parâmetros definidos antes do teste](https://github.com/jcempro/indices/commit/19c9261) e [estudo reproduzível](previsao.md) com 16 séries, oito estratégias e 944 previsões por estratégia. Repetição com a mesma saída de 366.462 bytes. Conferidos os 32 MAEs e as 32 contagens da produção. O seletor teve 58/384 acertos no mês, 46/384 em 12 meses e 38/176 no período mensal posterior. A piora do MAE anual em 11 indicadores contraindica a adoção geral. A persistência mensal da PNAD fica como proposta para validação futura. As fontes sugeridas para o IPCA não foram integradas.

[CI da fonte f273299](https://github.com/jcempro/indices/actions/runs/52156228237) aprovada. Passaram 40 testes locais, conferência do consolidado, montagem isolada e clientes Worker e Node. [Publicação 3c9aeb5](https://github.com/jcempro/indices/actions/runs/52156454839) altera HTML, README e referência de origem. As 34 respostas HTTPS conferem com a montagem e há CORS nos 23 JSONs. Em Chrome, as referências começaram fechadas e abriram e fecharam por teclado, com e sem JavaScript. Conferidos ambos os temas e larguras de 320 a 1280 pixels. ScienceDirect e Taylor & Francis responderam 403 ao navegador automatizado. Confirmado acesso ao texto de trabalho no BCB e ao material didático da Penn State.

## Ampliação do catálogo e teste de cruzamentos · adendo 26

[Protocolo 3416150](https://github.com/jcempro/indices/commit/3416150), [resultados por série e prazo](cruzamento.md) e [validação da fonte 97763cc](https://github.com/jcempro/indices/actions/runs/52167813774). O protocolo foi fixado antes da comparação. A extensão de RCF/estudos.md centralizou as unidades por referência aos métodos existentes e manteve a regra de aprovação. As 1.364 novas observações conferiram em segunda consulta e a renovação do pacote preservou o controle 9526e3518ddd087c55c22630f700b32346835f2ae5e06e816a996563a22b5a1c. Validada a PTAX diária com uma entrada por data. A inflação implícita continua fora por falta de série gratuita com redistribuição e compatibilidade demonstradas.

Duas execuções reproduziram o mesmo arquivo de 12.744 previsões. Foram conferidos 44 testes locais, a compilação, o Worker, o cliente Node, as matrizes e os 27 pares de desempenho do catálogo e séries. A [revisão pública e7efaa8](https://github.com/jcempro/indices/actions/runs/52168032589) preserva os históricos, a seleção e as métricas anteriores em todas as 16 séries. O avaliador prospectivo localizou a primeira emissão dos quatro pilotos e nenhum resultado encerrado. Acompanhamento pendente de divulgações reais.

Em produção, as 45 respostas HTTPS coincidiram com a montagem local e os 34 JSONs responderam com CORS. No Chrome, conferidas as 27 opções, os comparativos de 120 meses, a navegação por teclado, a região de aprendizado, os dois temas e a tabela sem JavaScript. Testadas larguras de 320 a 1280 pixels, inclusive texto ampliado em 25%.
