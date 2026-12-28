# Distribuição e aceite

Pelo [adendo 22](../.ia.rules/state/requests/FT-001/adendo-22.md), a seção Sobre DEVE identificar e vincular o autor, o código e sua licença MPL 2.0. Distinguir fontes e licenças dos dados, atribuir o selo e os componentes distribuídos e incluir o aviso da licença do Preact usado na montagem. Manter a consulta CPA e a leitura sem JavaScript.

O primeiro parágrafo DEVE apresentar finalidade e entrega em JSON, identificar a API como redistribuidora do histórico de fontes oficiais e reconhecidas, distinguir cálculos verificáveis de estimativas próprias falíveis e atribuir a autoridade pelos dados às fontes de origem ([adendo 13](../.ia.rules/state/requests/FT-001/adendo-13.md)).

Pelo [adendo 14](../.ia.rules/state/requests/FT-001/adendo-14.md), explicitar que toda métrica histórica calculada exclusivamente de observações oficiais conserva a origem oficial dos dados, mesmo quando o órgão não publica o resultado. Identificar a autoria do cálculo sem estender essa qualificação a projeções, regras próprias ou declarações de terceiros.

Pelo [adendo 10](../.ia.rules/state/requests/FT-001/adendo-10.md), o site DEVE separar na entrada e no guia, por rota e campo, observações das fontes, cálculos reproduzíveis sem inferência e estimativas sujeitas a erro. Aplicar [as regras de procedência](dados.md) inclusive ao consolidado misto. Explicitar precisão, conferência e limites. Exibir selo CPA pessoal, autoria, ressalva de endosso e consulta direta no ANBIMA Edu em nova aba identificada, inclusive sem JavaScript no site.

Conforme o [adendo 11](../.ia.rules/state/requests/FT-001/adendo-11.md), demonstrar com a mesma série publicada a média aritmética verificável pelas entradas e pela fórmula. Reproduzir uma projeção não comprova a realização futura, mesmo quando se extrapola uma média.

O [adendo 12](../.ia.rules/state/requests/FT-001/adendo-12.md) mantém a consulta individual e adiciona comparativos de inflação, juros e poupança e índices de bolsa em reais. Compor taxas observadas na escala de cada série em janelas completas comuns com base zero, eixo único, datas e valores por linha acessíveis sem depender de cor. Explicitar diferenças metodológicas. Manter PNAD e IBC-Br individuais.

Site, README de desenvolvimento e apresentação de main DEVEM priorizar a API, acesso direto e atualização semanal. Cada linha oferece observações e fonte identificada. Oferecer Aprendizado apenas com perfil real. Ausência de série exige motivo e documentação pertinente. Manter navegação, tema, gráfico, controles nativos rotulados e foco visível, inclusive com teclado e largura de 320 pixels CSS. Sem script ou sob falha manter tabela, documentação e downloads. Só exibir indicadores de estado com evidência vigente.

Centralizar parâmetros de aquisição compartilhados em config, inclusive limites, endereços e rótulos lidos pelo extrator Python isolado. Preservar a base mais recente de main em builds assistidos e automáticos. Conferir a entrega pública por conteúdo e origem após implantação.

TR em /dist/indices.json segue o método de src/indices/tr.ts da revisão 45447ad. Consultar SGS 226 com datas DD/MM/AAAA. Calcular a média de todos os aniversários por mês de início e compor 12 meses incluindo o corrente, com arredondamento em porcentagem a duas casas na entrada, nas médias e no resultado. Dados insuficientes ou HTTP inválido mantêm a coleta anterior. O zero de contingência do bundle antigo não comprova nova observação. Manter os controles 142502f em /dist/indices-v1.json e /dist/run-v1.js. As matrizes e o consolidado são independentes desse cliente.

O publish monta atomicamente o site e a API e conserva a última saída até validar a sucessora. Renovação em branch temporária. O Pages já configurado para a raiz de main recebe somente a entrega verificada, com revisão de origem vinculada. No modo de publicação por branch, o workflow de Pages do GitHub executa a implantação após integração verificada. Nenhuma geração de release ou transferência de segredo entre repositórios.

O Worker original deve responder inclusive na primeira consulta sem cache, preservar o contrato assíncrono em Node e navegador, resolver erro e prazo excedido e tolerar indisponibilidade de Worker. A cópia de controle permanece identificada. Mudança de mecanismo exige teste de consulta direta, sem depender da demonstração.

Node 24+, TypeScript, HTML, SCSS e TSX. Configuração compartilhada em JSON. Integração de outra linguagem exige contrato explícito e teste. Site estático acessível, exemplos, laboratório no navegador com dados locais, fontes, limites, atribuição, links do repositório e disponibilidade por série. Preservar acesso sem JavaScript a dados e documentação. Isolar artefatos finais de código privado, dependências de desenvolvimento, diagnósticos, testes e automação.

Preservar /dist/indices.json, indices.tr.current inclusive zero, updated interno e externo, /dist/run.js, /assets/js/main.js, ECONIDX, EconomicIndicesClient, getIndices, clearIndices e operações de armazenamento nos ambientes correspondentes. Manter a demonstração anterior. API nova é aditiva.

Montar os arquivos anteriores a partir de uma única revisão conferida. Validar exportações TypeScript separadamente dos globais do navegador. Na demonstração, limitar a espera pelo Worker. Se falhar, identificar a publicação estática consultada e sua data, sem renovar o cache. Rejeitar valor não numérico, data ausente ou futura. Se ambas as leituras falharem, oferecer nova tentativa sem presumir TR zero.

Sem release. Estender publish e release pelos hooks oficiais, este último sem criação de tag ou publicação. GitHub Actions e Pages exclusivamente. Atualização semanal e manual serializadas, trabalho em branch temporária, integração somente após validação, publicação originada de main verificada. Separar permissões de escrita e implantação. Validar sobreposição de pelo menos duas competências e histórico integral retido. Se uma fonte falhar, reter série e t reais. Falha total, divergência ou perda bloqueiam promoção. Repetição idêntica não cria commit. Preservar material de origem conforme licença, retenção declarada, histórico Git e recuperação por nova revisão validada.

I30 exige verificação HTTPS pública de cada rota e CORS no navegador consumidor, corte e versões documentados, prova de licenças, equivalência de todos os meses, resumos, perfis, composições, renda, câmbio e resultados do plano, logs de renovação e reversão após falha simulada. Comparar com última revisão válida e piso histórico independente. Só então remeter evidência ao consumidor, que mantém controle paralelo, política de origem, produtor e pipeline próprios até validar a substituição. A retirada e os testes do plano pertencem à outra frente.

## Identidade visual e descoberta

Adendos 27 e 28 da FT-001, contrato FT-002. O símbolo quadrado reúne três barras com cortes laterais e acento agudo destacado sobre a central. A assinatura usa índices em Manrope Bold, horizontal ou vertical. Distribuir manual, SVG em curvas e PNG em múltiplas resoluções, inclusive alta, nas variantes clara, escura, preta, branca e cinza. Manter legibilidade em ícones e geometria plana apta a extrusão.

O site apresenta a assinatura conforme o tema, ícones de navegador e aplicativo, URL canônica, título e descrição fiéis à API, prévia social e dados estruturados com referências absolutas às imagens. A montagem e a promoção conferem os recursos da revisão e preservam os clientes e dados existentes.
