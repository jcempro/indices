https://github.com/jcempro/indices/issues/2
2026-12-22T18:24:08Z · JeanCarloEM

# Estruturar, governar e estabelecer a publicação automatizada da API

Aplicar a governança [`Axiotrel/governance`](https://github.com/Axiotrel/governance), avaliar a estrutura atual do repositório e adequá-la às respectivas diretivas, incluindo a criação ou atualização do `RCF.md`, segmentado em múltiplos arquivos conforme o padrão da governança.

Estabelecer as seguintes diretrizes técnicas e operacionais:

- **Tecnologias:** Node.js 24+ quando necessário; TypeScript como linguagem principal, sem excluir outras linguagens quando bibliotecas open source, seguras e mantidas reduzirem a implementação própria. Integrações multilíngues DEVEM ser planejadas, implementadas e normatizadas.
- **Site e interface:** publicação exclusivamente via GitHub Pages e GitHub Actions, utilizando TypeScript, SCSS, TSX e HTML. Priorizar bibliotecas, componentes e soluções existentes, reduzindo código próprio.
- **Configuração:** todo valor ou definição potencialmente configurável DEVE ser centralizado em uma estrutura transversal, independente de linguagem, com organização e nomenclatura que favoreçam identificação e rastreabilidade.
- **Contratos da API:** padronizar e normatizar templates, paths, propriedades, formatos, condições, modalidades, valores padrão e tratamentos de dados insuficientes, omitidos ou inexistentes, seguindo as melhores práticas.
- **Dados e resiliência:** disponibilizar a API estaticamente, pré-compilada e periodicamente atualizada. O processo DEVE ser não destrutivo e fail-safe: esgotar alternativas técnicas pertinentes antes de falhar graciosamente, preservando sempre os dados da última atualização bem-sucedida, sem perda, degradação ou regressão.
- **Fontes e periodicidade:** utilizar exclusivamente APIs públicas gratuitas, sendo vedadas fontes pagas. Definir periodicidade adequada aos índices e indicadores econômicos, preferencialmente semanal, com execução autônoma e agendada via GitHub Actions.
- **Publicação:** integrar os dados estáticos da API ao próprio site. Atualizações efetivas dos dados DEVEM republicar o GitHub Pages, mantendo site e API sincronizados.
- **Integridade de `main`:** manter exclusivamente conteúdo funcional e publicável. Todo desenvolvimento ou atualização, inclusive de processos automatizados e dados, DEVE ocorrer em branch temporária, ser previamente verificado quanto à funcionalidade e aderência e somente então ser integrado a `main`, que constitui a origem das publicações públicas.

**Resultado esperado:** repositório governado, organizado e normatizado, com API estática e site integrados, atualização automatizada e resiliente e publicação restrita a versões funcionais e verificadas.