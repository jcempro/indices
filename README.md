<!-- AI-PROCESSED -->
# Índices econômicos

[Evidências de publicação](operacao/evidencias.md) · [Operação do Pages](operacao/README.md) · [Implementações em andamento](IMPLEMENTACOES.md) · [Contratos e critérios de aceite](RCF.md) · [Repositório](https://github.com/jcempro/indices)

A API anterior atende [TR](https://indices.jcem.pro/dist/indices.json). O [laboratório](https://indices.jcem.pro/) reúne 16 indicadores e oferece [consolidado](https://indices.jcem.pro/indicadores.json), [matriz mensal](https://indices.jcem.pro/api/v1/mensal.json) e [anual](https://indices.jcem.pro/api/v1/anual.json). O IFIX e a migração do consumidor dependem de provas adicionais. Não há release do produto.

## Verificar localmente

Use Node 24+, Git e npm. Para renovar bolsas use também Python 3.10+ com biblioteca padrão. Instale as dependências de desenvolvimento com `npm install` e execute na raiz do projeto.

```sh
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

Para reproduzir o [experimento](RCF/estudos.md) com o histórico local, execute `node scripts/estudos.ts __tmp__comparacao.json`. A saída no terminal mostra código, horizonte em meses, número de cortes e perdas médias ponderadas do retorno nominal para previsão constante, controle com perfil e candidato de regime. O JSON guarda parâmetros, hash de entrada, cortes, erros e estatísticas. Valores menores de perda são preferíveis dentro da mesma linha. O estudo não modifica o site.

No corte de novembro de 2026, em 12 meses, o candidato ficou abaixo da perda do controle em Selic (0,068998 ante 0,073042 em 26 cortes) e acima no IDIV (0,060132 ante 0,057021 em cinco cortes). Para as bolsas em 36 meses há apenas um corte por série. Não há evidência de ganho geral. Projeções não são garantias.

## Fontes e limites

O [controle público](https://livra.me/indicadores.json) de novembro de 2026 iniciou a série, conforme [registro de origem](dados/origem.json). Foram recalculados resumos, perfis e composições. A conferência incremental cobre as últimas competências do [BCB](https://dadosabertos.bcb.gov.br/), o [IPCA do IBGE](https://sidra.ibge.gov.br/tabela/1737) e retornos de referência das [lâminas da CVM](https://dados.cvm.gov.br/dataset/fi-doc-lamina), sob [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). A auditoria de todas as competências do consolidado está registrada nas evidências de publicação. O consolidado não contém cadastros de fundos. IFIX permanece identificado como indisponível nos modelos da [issue 1](https://github.com/jcempro/indices/issues/1).
