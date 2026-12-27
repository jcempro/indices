# IFIX e a cobertura de dez anos

Em 26/12/2026, a [issue #1](https://github.com/jcempro/indices/issues/1) continua aberta. A consulta às fontes abaixo não comprovou, em um mesmo canal, a identidade do IFIX, os dez anos completos, a atualização gratuita e a permissão para redistribuir a série na API pública. O catálogo mantém o link da metodologia e a indicação de indisponibilidade. Não há observações, estatísticas ou perfil de aprendizado do IFIX em produção.

## Critério de inclusão

A [B3 define o IFIX como índice de retorno total](https://www.b3.com.br/pt_br/market-data-e-indices/indices/indices-de-segmentos-e-setoriais/indice-de-fundos-de-investimentos-imobiliarios-ifix.htm). Para o corte de novembro de 2026, são necessários 120 retornos mensais em reais desde dezembro de 2016 ou 121 fechamentos mensais desde novembro de 2016. No segundo caso, dividir cada fechamento pelo anterior e subtrair um, sem somar proventos novamente. Descartar séries de cotas, ETFs, IMOB e IFIX L.

## Bases abertas consultadas

| Fonte | Verificação e resultado |
|---|---|
| [Lâminas da CVM](https://dados.cvm.gov.br/dataset/fi-doc-lamina) | Os 120 arquivos mensais continham 444.823 linhas. Nenhuma referência exata ou candidata em `INDICE_REFER`. A busca anterior cobria apenas 11 arquivos de fechamento. |
| [Informes mensais de FII da CVM](https://dados.cvm.gov.br/dados/FII/DOC/INF_MENSAL/DADOS/inf_mensal_fii_2026.zip) | Nos três CSV de 2026 não identifiquei coluna de retorno do índice de referência. O [catálogo da CVM](https://dados.cvm.gov.br/api/3/action/package_search?q=IFIX) também retornou zero resultados para IFIX. |
| [Ipeadata](https://www.ipeadata.gov.br/api/odata4/Metadados) | Entre 4.157 registros de metadados, a busca pela sigla e pela descrição do índice de fundos imobiliários não identificou a série. |
| [Banco Central](https://dadosabertos.bcb.gov.br/api/3/action/package_list) | Conferidos 4.261 nomes de conjuntos. A [pesquisa por IFIX](https://dadosabertos.bcb.gov.br/api/3/action/package_search?q=IFIX) não retornou itens. |

As contagens se referem à data da consulta. Uma busca sem resultado não exclui uma publicação futura ou uma série identificada de outra forma.

## Outros canais e limites encontrados

- A [FAQ da B3](https://b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/distribuidores/perguntas-frequentes/) prevê distribuição gratuita de dados históricos a partir de D−1 por distribuidores e redistribuidores que os obtenham nas plataformas de Market Data. Essa previsão depende do canal de origem. Os [termos do site](https://www.b3.com.br/pt_br/termos-de-uso-e-protecao-de-dados/termos-de-uso/) tratam do uso de índices e as páginas de [boletins](https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/historico/boletins-diarios/pesquisa-por-pregao/) e [cotações](https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/historico/mercado-a-vista/cotacoes-historicas/) restringem a coleta automatizada. O [UP2DATA](https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/up2data/dados-disponiveis/) apresenta amostras, sem demonstrar acesso gratuito a toda a janela.
- A [API do OBM](https://obm.com.br/api/indices) é a candidata mais direta. Documenta histórico de pontos do IFIX com chave. A [seção 05 dos termos](https://obm.com.br/api/termos) restringe redistribuição em massa, espelhamento e serviços de acesso a dados brutos. Não foi comprovada a cobertura de 121 fechamentos nem a autorização para servir a série por esta API.
- Os planos gratuitos documentados pela [HG Brasil](https://hgbrasil.com/pricing/?origin=finance) e por [Dados de Mercado](https://www.dadosdemercado.com.br/api/docs/bolsa/cotacoes) oferecem, respectivamente, 30 dias e três meses de histórico nas opções de cotações consultadas. Listar o símbolo ou exibir o último preço não comprova acesso ao histórico. A [brapi](https://brapi.dev/faq/outros-indices) também não comprovou a cobertura e a redistribuição exigidas.
- Os [dados abertos do AtivoBR](https://ativobr.com.br/dados-abertos) identificam fundos por código. Os [termos do ANBIMA Data](https://www.anbima.com.br/pt_br/termos-de-uso-do-anbima-data.htm) não demonstraram permissão para republicar a série isolada. O [relatório de dezembro de 2025 do NaviraíPrev, página 61](https://www.naviraiprev.ms.gov.br/dist/uploads/files/4/RELATORIOS%20ATUARIAL/2025/12_2025_R_MEN_NAVIRA%C3%8DPREV.pdf?timestamp=1774051200035#page=61) serve para comparação pontual, sem demonstrar uma fonte contínua com a cobertura requerida.

## Como reproduzir a triagem

Na raiz, com Node 24, Python 3 e conexão à CVM, execute `node --use-system-ca scripts/auditar.ts --ifix`. O comando usa o corte do IPCA em `dados/indicadores.json`, consulta as pastas [histórica](https://dados.cvm.gov.br/dados/FI/DOC/LAMINA/DADOS/HIST/) e [corrente](https://dados.cvm.gov.br/dados/FI/DOC/LAMINA/DADOS/) e processa os ZIP em memória. A saída inclui URLs, hashes e contagens, sem cadastros de fundos.

A busca separa o rótulo exato das variantes com IFIX, FII ou referências textuais a fundos imobiliários. Variantes exigem revisão. Falha de leitura ou ausência de registros interrompe a varredura. O comando é opcional e não aumenta as requisições da rotina semanal.

```json
{"inicio":"2016-12","fim":"2026-11","registros":444823,"exatos":0,"candidatos":0}
```

## Cobertura do teste

Execute `node --test tests/catalogo.test.ts`. O caso sintético usa somente memória, preserva as 16 séries, verifica a integridade do pacote e exercita 17 × 120 observações mensais e 17 × 10 anuais. Confere a composição anual, as estatísticas nas duas janelas de cada matriz, os perfis de 12, 36, 60 e 120 meses e a avaliação em 1 e 12 meses. Com 119 retornos, as duas matrizes indicam histórico insuficiente. A retirada posterior de uma série incluída é rejeitada.

Antes da primeira inclusão real, guardar a evidência de direitos do canal de origem, conferir a continuidade e os retornos com uma referência independente, identificar o provedor efetivo no catálogo e validar a renovação com sobreposição. Só então gerar e publicar o aprendizado com os dados reais.
