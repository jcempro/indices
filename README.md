<!-- AI-PROCESSED -->
# Índices econômicos

[Implementações em andamento](IMPLEMENTACOES.md) · [Contratos e critérios de aceite](RCF.md) · [Repositório](https://github.com/jcempro/indices)

A API anterior atende [TR](https://indices.jcem.pro/dist/indices.json). A versão candidata acrescenta IPCA, CDI, Selic, poupança, Ibovespa, IDIV e S&P 500 BRL. O site candidato e a troca de consumidor dependem da publicação verificada. Não há release do produto.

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

## Renovar e recuperar

`npm run api:refresh -- __tmp__candidato.json` consulta HTTPS e escreve somente se houver diferença. Em falha parcial, a data da série retida não avança. Em falha total, o comando falha sem substituir a base. Guarde a versão anterior. Compare o candidato com ela via `node scripts/conferir.ts __tmp__candidato.json __tmp__conferido.json dados/indicadores.json`. O segundo caminho deve ser novo. Confirme o corte, as datas e a proveniência. Nunca atualize o piso histórico na rotina semanal.

Se uma publicação falhar, recupere o último arquivo válido do histórico em nova revisão, confira o prazo, refaça os testes e a montagem sem coleta e valide HTTPS antes de retomar. Histórico vencido só serve para diagnóstico. A implantação depende da configuração do Pages e das autorizações do projeto.

## Fontes e limites

O [controle público](https://livra.me/indicadores.json) de novembro de 2026 iniciou a série, conforme [registro de origem](dados/origem.json). Foram recalculados resumos, perfis e composições. A conferência incremental cobre as últimas competências do [BCB](https://dadosabertos.bcb.gov.br/), o [IPCA do IBGE](https://sidra.ibge.gov.br/tabela/1737) e retornos de referência das [lâminas da CVM](https://dados.cvm.gov.br/dataset/fi-doc-lamina), sob [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). O histórico anterior à sobreposição ainda depende do controle. O consolidado não contém cadastros de fundos. IFIX e as demais séries sem fonte validada são identificados como indisponíveis nos modelos da [issue 1](https://github.com/jcempro/indices/issues/1).
