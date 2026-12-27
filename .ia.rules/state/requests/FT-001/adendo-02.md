# Clarificar a finalidade da API, aprimorar sua documentação e concluir integralmente as pendências do projeto

## 1. Corrigir a comunicação da finalidade do projeto

O site público está visualmente muito bem construído; **preserve sua qualidade visual, seus gráficos, listagens, demonstrações e exemplos**, aprimorando o que for necessário sem descaracterizá-lo.

Entretanto, tanto o site quanto o README **DEVEM comunicar de maneira clara, precisa e inequívoca a verdadeira finalidade do projeto**: seu produto principal é uma **API estática de dados e indicadores econômicos, atualizada semanalmente, que não calcula nem constrói os índices, mas os consome de fontes oficiais, consolida e disponibiliza em uma API pequena, simples de compreender e utilizar, com baixo consumo de dados**.

O site público é uma demonstração, documentação e interface de exploração dessa API, não o produto em si nem sua finalidade principal. A apresentação atual pode induzir à interpretação equivocada de que o projeto é essencialmente um site de consulta e visualização de indicadores. **Corrija essa percepção**, estabelecendo uma hierarquia explícita entre produto, finalidade, dados disponibilizados, documentação e demonstrações de uso.

Também há necessidade e que seja inequivoca e explicita a informação de onde provem os dados, e de que se tratam de fontes oficiais ou reconhecidas. Deuxar explicito que, `aprendizado` é o úncio que baseado em modelação de dados, e que aprende com dados prévios, não sendo repasse de dados como ocorre com os demais.

Revise e aprimore a descrição institucional, os textos introdutórios, títulos, navegação e demais elementos pertinentes, mantendo coerência entre README, site, documentação e RCF. Explique também, com precisão, o significado e as implicações de a API ser estática, sem presumir características arquiteturais que não estejam efetivamente implementadas.

## 2. Corrigir a identificação e os links dos índices

Na coluna atualmente denominada **“Modelo”**, existem links cujo texto é simplesmente `JSON`, nomenclatura que pode não comunicar suficientemente seu propósito ou destino. **Avalie sua substituição por “Aprendizado” ou outra denominação mais apropriada**, conforme o significado efetivo do conteúdo vinculado, adotando rótulos curtos, claros, consistentes e inequívocos.

Verifique também todos os índices apresentados: **cada índice DEVE possuir o respectivo link pertinente**, corrigindo todas as ausências. Não deixe índices sem acesso à documentação, modelo ou recurso correspondente quando este existir. Os destinos e rótulos DEVEM ser semanticamente corretos, acessíveis e coerentes entre si; não invente destinos para suprir lacunas.

## 3. Executar integralmente as pendências, otimizar a implementação e publicar os resultados

Consulte e **implemente integralmente todas as Issues abertas deste repositório**, consolidando-as com Issues, TO-DOs e FTs existentes ou em andamento. Identifique e trate sobreposições, duplicidades, dependências, conflitos, lacunas e precedências, preservando a rastreabilidade. Nenhuma demanda pertinente poderá ser ignorada ou descartada sem avaliação e justificativa.

Fica **expressamente autorizada a normatização, reestruturação, refatoração e implementação necessárias**, desde que preservadas integralmente a funcionalidade, a qualidade e a estabilidade existentes. **É terminantemente vedada qualquer degradação ou regressão, inclusive cumulativa, indireta ou paulatina.** Estabeleça ou amplie testes e verificações comparativas antes/depois, abrangendo funcionalidades, integração, interface, acessibilidade, desempenho, compatibilidade, builds e artefatos publicados. Não considere concluída nem publique qualquer alteração cuja segurança e ausência de regressões não tenham sido adequadamente verificadas.

Mantenha a árvore Git continuamente limpa, realizando commits atômicos, rastreáveis e pushes frequentes, sem acumular alterações pendentes ou deixar arquivos e artefatos residuais sem tratamento.

**Publicação:** se o projeto for passível de release, fica prévia e expressamente autorizada sua publicação, com incremento de `+0.0.1` (PATCH, conforme o versionamento adotado), incluindo os artefatos e registros pertinentes. Se o site ou produto for publicável no GitHub Pages, fica igualmente autorizada e exigida sua publicação, com verificação efetiva do build e da implantação.

## 4. Reduzir implementação própria e custo de manutenção por reutilização

Avalie criteriosamente a adoção de componentes prontos, bibliotecas e sistemas de design open source e efetivamente mantidos, **especialmente para formulários, controles, validação, campos, seletores, listas, navegação e demais interfaces recorrentes**. O objetivo é reduzir implementação própria, duplicidade, complexidade, manutenção e custo total, sem introduzir dependências desnecessárias ou comprometer a arquitetura.

Investigue e compare, sem impor adoção arbitrária:

- **Componentes e sistemas de design:** Web Awesome (incluindo componentes e ícones); Adobe Spectrum; Material Design 3; Tailwind UI/Tailwind Plus; daisyUI; zagjs; Shoelace. **Microsoft Fluent DEVE ser considerada somente como última alternativa.**
- **Ícones:** Font Awesome; Lucide; Tabler Icons; Phosphor Icons; Heroicons; Bootstrap Icons.

A avaliação **DEVE considerar obrigatoriamente** manutenção e evolução reais, atividade dos mantenedores, frequência e qualidade das atualizações, estabilidade, maturidade, documentação, acessibilidade, compatibilidade arquitetural e tecnológica, customização e tematização, qualidade visual e funcional, cobertura de componentes — especialmente formulários —, dependências transitivas, impacto no bundle, desempenho, tree-shaking, modularidade, licenciamento e restrições de redistribuição ou uso comercial. Não presuma que os itens sejam igualmente ativos, gratuitos, open source, equivalentes ou adequados.

Investigue também alternativas e práticas correlatas: adoção integral ou seletiva, composição de componentes, Web Components, componentes headless e máquinas de estado, adapters e wrappers, HTML semântico e controles nativos, progressive enhancement, tokens de design, CSS customizável, carregamento sob demanda e importações individuais. Avalie benefícios, limitações e custos, evitando tanto reimplementação desnecessária quanto abstrações e dependências excessivas.

**Formulários DEVEM receber atenção especial:** avalie campos e controles, validação nativa e customizada, mensagens e identificação de erros, estados de interação, navegação por teclado, gerenciamento de foco, instruções e associações semânticas, agrupamentos, seletores, autocomplete/combobox, upload, formulários complexos e responsividade. Considere WCAG 2.2, WAI-ARIA Authoring Practices e as melhores práticas de acessibilidade e usabilidade, sem substituir recursos semânticos nativos por implementações customizadas desnecessárias.

A lista fornecida **NÃO É EXAUSTIVA e NÃO determina adoção obrigatória**. Pesquise, estude e avalie outras bibliotecas, componentes, padrões, técnicas e práticas reconhecidas que possam atender melhor às necessidades reais. A escolha DEVE decorrer de análise comparativa e fundamentada, priorizando reutilização efetiva, sustentabilidade, baixo custo de manutenção, acessibilidade, compatibilidade, eficiência e ausência de regressões.

**Sinais de atenção que DEVEM ser revalidados:** Shoelace foi declarado sem desenvolvimento ativo, tendo Web Awesome como sucessor; `@material/web` informa estar em modo de manutenção, aguardando novos mantenedores; Tailwind UI foi renomeado para Tailwind Plus e teve novas aquisições comerciais encerradas em setembro de 2026, conforme anúncio oficial; daisyUI oferece uma camada de classes CSS para componentes, com integração ao Tailwind, mas sem se limitar necessariamente a ele; zagjs fornece comportamentos headless baseados em máquinas de estado, não um sistema visual completo. Essas distinções DEVEM orientar a investigação, sem substituir a verificação atualizada das alternativas.

## 5. Qualidade dos dados, contratos e documentação técnica

Como o produto depende da consolidação de indicadores provenientes de fontes oficiais, avalie também práticas que assegurem clareza, integridade, rastreabilidade e confiabilidade dos dados publicados, incluindo, quando aplicável:

- identificação e vinculação das fontes oficiais, atribuição e proveniência dos dados;
- datas de referência, atualização, publicação e indicação de defasagem;
- contratos, estrutura, nomenclatura, tipos e metadados consistentes;
- validação dos dados de origem e dos artefatos publicados;
- tratamento de indisponibilidade, inconsistência ou alteração nas fontes;
- versionamento e compatibilidade dos formatos e estruturas;
- documentação de limitações, periodicidade, significado e utilização dos indicadores.

Estude a adequação de padrões e ferramentas como OpenAPI e JSON Schema para descrever, validar e documentar a API e seus dados, sem impor sua adoção quando tecnicamente desnecessária. A documentação DEVE ser compreensível para pessoas e suficientemente estruturada para permitir consumo automatizado, sem confundir exemplos de uso, modelos de dados, fontes e artefatos efetivamente disponibilizados.

## Resultado esperado

Todas as pendências pertinentes implementadas e consolidadas; README e site comunicando inequivocamente que **a API estática é o produto e o site é sua demonstração/documentação**; todos os índices devidamente identificados e vinculados; melhor aproveitamento tecnicamente justificável de componentes existentes; dados e contratos adequadamente documentados; governança e implementação normatizadas; manutenção e complexidade reduzidas; ausência de degradações e regressões; árvore Git íntegra; e releases e publicações realizados sempre que aplicáveis.

**Não se limite às soluções e técnicas citadas.** Estude, investigue e avalie as melhores práticas e alternativas pertinentes ao contexto real do projeto, justificando as decisões e priorizando soluções sustentáveis, simples, eficientes e verificáveis.