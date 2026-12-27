<!-- AI-PROCESSED -->
# Índices · API estática de indicadores econômicos

[![Testes de dev](https://img.shields.io/github/actions/workflow/status/jcempro/indices/run-node-cron.yml?branch=dev&event=push&label=testes)](https://github.com/jcempro/indices/actions/workflows/run-node-cron.yml?query=branch%3Adev+event%3Apush)
[![Atualização semanal](https://img.shields.io/github/actions/workflow/status/jcempro/indices/run-node-cron.yml?branch=main&event=schedule&label=atualiza%C3%A7%C3%A3o%20semanal)](https://github.com/jcempro/indices/actions/workflows/run-node-cron.yml?query=branch%3Amain+event%3Aschedule)
[![Linguagem principal TypeScript](https://img.shields.io/badge/linguagem-TypeScript-3178c6?logo=typescript&logoColor=white)](https://github.com/jcempro/indices/tree/dev/motor)
[![Node.js 24 ou superior](https://img.shields.io/badge/Node.js-24%2B-43853d?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Licença MPL 2.0](https://img.shields.io/badge/licen%C3%A7a-MPL%202.0-blue)](LICENSE)

A API distribui dados econômicos em **JSON compacto, com atualização semanal**. Cada série separa as observações de fontes oficiais ou reconhecidas em `a` das estimativas experimentais em `Machinelearning`. Médias e acumulados históricos usam apenas os dados observados. O [site](https://indices.jcem.pro/) documenta a API e demonstra como explorar os dados com gráficos e tabelas.

[Documentação e demonstração](https://indices.jcem.pro/) · [Catálogo JSON](https://indices.jcem.pro/api/v1/constantes.json) · [Fontes](#fontes-e-limites) · [Desenvolvimento](#verificar-localmente) · [Operação](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/operacao/README.md)

## Como funciona

**Estática** significa que cada endereço entrega um arquivo pronto por HTTPS, sem chave. Um GET não consulta o provedor nem executa o modelo. O [GitHub Actions](https://github.com/jcempro/indices/actions/workflows/run-node-cron.yml) agenda a verificação às quintas-feiras, às 10h UTC. O GitHub Pages serve a revisão aprovada de main. As competências são mensais e podem variar por série. A rotina preserva a última coleta válida em falha parcial. Uma falha total bloqueia a promoção.

## Início rápido

Para economizar tráfego, baixe apenas a série de interesse. Este exemplo usa o [IPCA](https://indices.jcem.pro/api/v1/series/433.json), em JavaScript com suporte a `await`.

```js
const r = await fetch('https://indices.jcem.pro/api/v1/series/433.json')
if (!r.ok) throw Error('IPCA indisponível')
const { id, m, t, a, escala, Machinelearning } = await r.json()
const idade = Date.now() - t
if (idade < 0 || idade >= 30 * 86400000) throw Error('Confira a coleta')
console.log(m, (100 * a.at(-1) / escala).toFixed(2) + '%')
if (Machinelearning?.vence > Date.now()) {
  const { escolha, estimativas, unidade } = Machinelearning.selecao
  console.log('Projeções experimentais', escolha.modelo, estimativas, unidade)
  const d = Machinelearning.desempenho
  if (d.versao !== 1) throw Error('Versão desconhecida')
  const teste = d.indices[id]
  if (teste) {
    const { acertos, aprovado, mae, ganho } = teste[12]
    console.log({ acertos, erros: teste.n - acertos, aprovado, mae, ganho })
  }
}
```

## Aprendizado experimental

O [estudo de cruzamentos](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/operacao/cruzamento.md) mede o efeito de incluir preços, núcleos, commodities e expectativas. O campo opcional `Machinelearning.piloto` identifica as alternativas em validação na PNAD, PTAX, no IBC-Br e no S&P 500 BRL. A previsão ativa permanece em `selecao`. Para reproduzir, execute `node scripts/cruzamento.ts __tmp__painel.json` com destino novo.

Consulte o [desempenho por indicador](https://indices.jcem.pro/#aprendizado) e o [exemplo de consumo](https://indices.jcem.pro/#usar-perfil). Em `Machinelearning`, `selecao.escolha` informa o modelo e a janela atuais. `selecao.estimativas` compara a estimativa com a referência em 1 e 12 meses. Confira a unidade e o vencimento.

Acesse `Machinelearning.desempenho.indices[id]` na série para consultar um indicador ou no [catálogo](https://indices.jcem.pro/api/v1/constantes.json) para consultar todos os disponíveis. Na versão 1, `n` conta decisões por prazo. Os campos `1` e `12` identificam meses. Uma entrada nula indica ausência de teste. Para cada prazo, leia os seguintes campos.

| Campo | Interpretação |
|---|---|
| `acertos` | Previsões com erro absoluto de até 4% do módulo do observado. Zero exige previsão zero. |
| `aprovado` | Todas as decisões do prazo ficaram na faixa. A taxa de acerto é `acertos / n`. |
| `mae` | Erro absoluto médio em pontos percentuais. |
| `ganho` | Redução proporcional do MAE frente à referência. Negativo indica piora. Nulo indica erro zero da referência. |

A `tolerancia` de 0,04 é uma regra deste projeto. Sobre 0,25%, a faixa vai de 0,24% a 0,26%. Os resultados medem a seleção em testes históricos e não garantem previsões futuras. Os diagnósticos de treino e comparação ficam na [validação](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/tests/selecao.test.ts).

**Migração.** A rota separada de aprendizado foi retirada. Faça um único GET de `/api/v1/series/{id}.json`. Os leitores do histórico podem ignorar a chave nova. Se o seu esquema rejeita campos adicionais, permita `Machinelearning`. Identificação, mês, coleta e controle permanecem na raiz.

## Arquivos da API v1

| Arquivo | Conteúdo |
|---|---|
| [Catálogo](https://indices.jcem.pro/api/v1/constantes.json) | 28 códigos. Para cada item de `catalogo`, consulte `disponivel`, `produtor`, `canal`, `fonte`, `serie` e `perfil`. Resolva `serie` a partir de `https://indices.jcem.pro/`. O fragmento `#/Machinelearning` de `perfil` identifica o bloco da mesma série. Caminho nulo indica que não há arquivo. |
| [Consolidado v1](https://indices.jcem.pro/indicadores.json) | Quatro séries SGS e três de bolsa, resumos, composições e perfis. [Contrato dos campos e escalas](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/RCF/dados.md). |
| [Complementares](https://indices.jcem.pro/api/v1/complementos.json) | 20 séries com calendários próprios. IBC-Br, PTAX e IC-Br usam níveis. PNAD, difusão e Focus usam taxas sem capitalização. |
| [Mensal](https://indices.jcem.pro/api/v1/mensal.json) e [anual](https://indices.jcem.pro/api/v1/anual.json) | 120 meses e dez blocos consecutivos de 12 meses. Recalcule a fração com a escala da própria matriz. Consulte `ordem`, `estado` e as datas do indicador antes das datas gerais. |
| [Série do IPCA](https://indices.jcem.pro/api/v1/series/433.json) | As [27 séries](https://indices.jcem.pro/#series) incluem histórico e aprendizado no mesmo JSON. O consolidado mantém os sete perfis resumidos em `o`. No [IBC-Br](https://indices.jcem.pro/api/v1/series/ibc.json), o modelo usa variações do nível. Na [PNAD](https://indices.jcem.pro/api/v1/series/pnad.json), os erros são em pontos percentuais. |
| [TR anterior](https://indices.jcem.pro/dist/indices.json) | Compatibilidade com o cliente original. Compõe médias de aniversários e inclui o mês corrente. A TR da matriz usa períodos fechados do primeiro dia ao primeiro dia. |

Em cada série, `a` contém inteiros do mês mais antigo até `m` (AAAA-MM). `t` registra a coleta em milissegundos Unix. Não o use como data de divulgação ou implantação. Um valor zero é uma observação válida. Verifique atrasos e descarte coletas futuras ou vencidas. Os [métodos](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/RCF/estudos.md) separam transformações determinísticas, como a razão de níveis do IBC-Br e a média da PNAD, do aprendizado experimental.

## Verificar localmente

O código e os testes ficam em [dev](https://github.com/jcempro/indices/tree/dev). A branch main contém os arquivos públicos do Pages. Para reproduzir o ambiente da CI use um clone novo, Node.js 24+, npm e Git. A coleta das bolsas também requer Python 3.10+ com biblioteca padrão.

```sh
git clone --branch dev https://github.com/jcempro/indices.git
cd indices
node -e "require('node:fs').copyFileSync('operacao/dependencias.json', 'package-lock.json')"
npm ci --ignore-scripts
npm run check
npm run api:check
npm run build:site -- __tmp__preview origin/main
python -m http.server 4173 --bind 127.0.0.1 --directory __tmp__preview
```

Abra [o laboratório](http://127.0.0.1:4173/) e selecione série e janela. Os cálculos do navegador usam observações mensais em frações. O ajuste dos modelos ocorre no build. A tabela, os dados e a documentação continuam acessíveis sem JavaScript.

O destino de build deve ser novo. A montagem lê a API legada da referência Git indicada, sem editar a árvore de trabalho. Use `HEAD` somente após incorporar a TR validada. O comando Vite original `npm run build` continua separado e escreve em dist. Para regenerar o acompanhamento use `npm run ft`.

### Compatibilidade do cliente anterior

O build do site fixa uma única revisão Git e confere os dois scripts de navegador contra os bytes públicos de `142502f`. Mudanças nesses scripts exigem revisão dos contratos e das assinaturas em `motor/legado.ts`. A TR pode ser renovada separadamente. Execute `node scripts/testar-legado.mjs __tmp__preview` para testar o cliente Node sem rede.

O Worker de `dist/run.js` consulta o arquivo estático do mesmo servidor e encerra após responder. Solicitações simultâneas compartilham o trabalho. Se a criação ou a leitura falhar, o cliente tenta o mesmo arquivo no navegador. Falha completa retorna null. A demonstração identifica a origem e a data. O código Node anterior é mantido no bundle e o cliente de controle fica em `dist/run-v1.js`. Execute `node scripts/testar-worker.mjs __tmp__preview` para conferir o JavaScript incorporado.

## Renovar e recuperar

`npm run api:refresh -- __tmp__candidato.json` consulta HTTPS e escreve somente se houver diferença. Em falha parcial, a data da série retida não avança. Em falha total, o comando falha sem substituir a base. Guarde a versão anterior. Compare o candidato com ela via `node scripts/conferir.ts __tmp__candidato.json __tmp__conferido.json dados/indicadores.json`. O segundo caminho deve ser novo. Confirme o corte, as datas e a proveniência. Nunca atualize o piso histórico na rotina semanal.

Se uma publicação falhar, recupere o último arquivo válido do histórico em nova revisão, confira o prazo, refaça os testes e a montagem sem coleta e valide HTTPS antes de retomar. Histórico vencido só serve para diagnóstico. A implantação depende da configuração do Pages e das autorizações do projeto.

## Avaliação histórica isolada

Para reproduzir o [experimento](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/RCF/estudos.md) com o histórico local, execute `node scripts/estudos.ts __tmp__comparacao.json`. A saída no terminal mostra código, horizonte em meses, número de cortes e perdas médias ponderadas do retorno nominal para previsão constante, controle com perfil e candidato de regime. O JSON guarda parâmetros, hash de entrada, cortes, erros e estatísticas. Valores menores de perda são preferíveis dentro da mesma linha. O estudo não modifica o site.

O [estudo de previsão por indicador e prazo](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/operacao/previsao.md) compara oito estratégias em 1 e 12 meses. Rode `node scripts/estudos.ts --previsao __tmp__previsao.json` com um nome de saída novo. As [referências acadêmicas](https://indices.jcem.pro/#referencias) e os testes experimentais ficam separados das previsões em produção.

No corte de novembro de 2026, em 12 meses, o candidato ficou abaixo da perda do controle em Selic (0,068998 ante 0,073042 em 26 cortes) e acima no IDIV (0,060132 ante 0,057021 em cinco cortes). Para as bolsas em 36 meses há apenas um corte por série. Não há evidência de ganho geral. Projeções não são garantias.

## Fontes e limites

O [controle público](https://livra.me/indicadores.json) de novembro de 2026 iniciou o consolidado, conforme [registro de origem](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/dados/origem.json). A [auditoria](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/operacao/evidencias.md) confere todo esse histórico. A renovação semanal verifica competências sobrepostas.

- O [Focus do BCB](https://dadosabertos.bcb.gov.br/dataset/expectativas-mercado) registra expectativas dos participantes. A série de medianas mensais segue a [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- O [SGS do Banco Central](https://dadosabertos.bcb.gov.br/) distribui as séries de juros, poupança, TR, atividade, preços e desemprego. O IBGE apura IPCA, INPC, IPCA-15 e PNAD. O IPCA é confrontado com os [números-índice do IBGE](https://sidra.ibge.gov.br/tabela/1737). IGP-M, IGP-DI e INCC-M vêm da FGV. O IPC-Fipe mede preços em São Paulo. Consulte os [códigos de origem](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/config/complementos.json).
- Ibovespa, IDIV e S&P 500 em reais são retornos de referência declarados nas [lâminas da CVM](https://dados.cvm.gov.br/dataset/fi-doc-lamina), sob [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). O arquivo exclui cadastros e cotas de fundos. A variante em reais já inclui câmbio e não discrimina dividendos. Nenhum provento é somado à parte.
- O [IFIX da B3](https://www.b3.com.br/pt_br/market-data-e-indices/indices/indices-de-segmentos-e-setoriais/indice-de-fundos-de-investimentos-imobiliarios-ifix.htm) permanece indisponível nas matrizes da [issue 1](https://github.com/jcempro/indices/issues/1) até comprovar histórico e direitos de distribuição. Há 27 séries disponíveis. A migração do consumidor exige validação própria.

## Contribuir

Consulte os [contratos](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/RCF.md), as [implementações em andamento](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/IMPLEMENTACOES.md) e as [evidências de validação](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/operacao/evidencias.md). Em um relato de inconsistência, inclua a URL, a competência, a fonte e o valor esperado. Para mudanças no código, informe os testes executados e preserve os clientes da API anterior.

## Projeto e licença

[JeanCarloEM](https://github.com/JeanCarloEM) · [Código](https://github.com/jcempro/indices/tree/dev) · [Issues](https://github.com/jcempro/indices/issues) · [MPL 2.0](LICENSE) para o código. A distribuição do produto ocorre pelo Pages, sem release de pacote. Veja a [avaliação dos componentes e contratos](https://github.com/jcempro/indices/blob/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862/operacao/alternativas.md).

[Revisão publicada](https://github.com/jcempro/indices/tree/97763ccd042851aaf8b6e6b1efcd9e6fddcf1862)
