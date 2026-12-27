# Decisão de interface e contratos · FT-001, #1 e #2

Em 26/12/2026, o fluxo de consulta usa um seletor de 16 séries, quatro períodos, tema, tabela, links e seções expansíveis. Mantemos o HTML estático para documentação, fontes e downloads. O gráfico usa Preact 10.29.8 do lock de CI, SVG e os controles do navegador. A página existente e a captura do pedido são a referência de desenho. O próprio build permite testar temas, dados e teclado sem converter um desenho externo em código.

## Como comparar

A tabela registra a versão estável indicada por latest no [registro npm](https://registry.npmjs.org/), data dessa versão, número de versões x.y.z publicadas em 2026 até a consulta e quantidade de dependências diretas declaradas. Para reproduzir, consulte o documento do pacote, filtre time por data e versões estáveis e leia license, dependencies e sideEffects de versions[dist-tags.latest]. A contagem inclui linhas de manutenção. Ela mede atividade de publicação, não atesta segurança nem qualidade. Verificamos também roteiros, documentação, composição dos pacotes e continuidade declarada. Não instalamos os candidatos. Dependências diretas não medem o tamanho transferido. Um componente pode trazer dependências transitivas, estilos, traduções e registros globais.

| Alternativa e documentação | Versão · data · publicações · dependências | Licença e decisão |
|---|---|---|
| [Web Awesome](https://webawesome.com/) · @awesome.me/webawesome | 3.16.0 · 09/12/26 · 16 · 15 | MIT no pacote aberto. Campos, select, validação, ícones e temas com Web Components. Bom candidato a controles mais ricos. Lit, posicionamento, localização e estilos duplicariam comportamentos nativos aqui. Separar Pro e direitos dos ícones. |
| [Adobe Spectrum](https://opensource.adobe.com/spectrum-web-components/getting-started/) · @spectrum-web-components/picker | 1.12.6 · 09/11/26 · 10 · 14 | Apache-2.0. Componentes de formulário maduros e documentação de uso. Picker compõe menu, popover, bandeja móvel e tokens. Integração de tema e foco mais cara que o seletor simples. |
| [Material Design 3](https://github.com/material-components/material-web/blob/main/docs/roadmap.md) · @material/web | 2.5.0 · 15/07/26 · 1 · 3 | Apache-2.0. Bons padrões para estados, label e erro. A implementação com Lit está em manutenção e busca mantenedores. Não atrelar o produto a esse runtime. |
| [Tailwind UI, hoje Plus](https://tailwindcss.com/blog/tailwind-plus) | Modelos comerciais | Coleção de modelos com restrições de redistribuição. [Anúncio de 09/09/26](https://tailwindcss.com/blog/tailwind-is-joining-shopify) encerra novas adesões e preserva clientes existentes. Não presumir licença nem confundir com Tailwind CSS. |
| [daisyUI](https://daisyui.com/docs/v5/) | 5.8.3 · 26/11/26 · 84 · 0 | MIT. Classes, temas e formulários, com Tailwind ou CSS compilado. Composição seletiva possível, mas estilos não resolvem foco nem validação. Seria preciso reconciliar seletores com os dois temas. |
| [Zag](https://www.zagjs.com/overview/introduction) · @zag-js/select | 1.49.5 · 18/12/26 · 36 · 9 | MIT. Máquinas de estado sem aparência pronta. Úteis para combobox complexo. Exigem integração de eventos, coleções, foco, posicionamento, adaptador e CSS com Preact. |
| [Shoelace](https://next.shoelace.style/) | 2.20.1 · 11/03/25 · 0 · 8 | MIT. Sem desenvolvimento ativo. O sucessor indicado é Web Awesome. |
| [GitHub relative-time](https://github.com/github/relative-time-element) | 5.5.0 · 23/11/26 · 6 · 0 | MIT. Componente independente para datas relativas. A competência absoluta AAAA-MM é mais útil para comparar séries e continua legível sem script. |
| [Fluent](https://github.com/microsoft/fluentui) · @fluentui/web-components, última alternativa | 3.3.0 · 21/12/26 · 19 · 2 | MIT. Campos e tokens mantidos. Acrescentaria uma segunda linguagem visual e adaptação de tema sem lacuna funcional. |

### Ícones

Uma marca própria e os caracteres de sol e lua dispensam fonte, kit remoto ou biblioteca. O botão tem nome acessível que indica a ação. Se o inventário crescer, preferir SVG individual local, com cor herdada e licença preservada. Ocultar ícones decorativos da árvore de acessibilidade e rotular o controle.

| Pacote | Versão · data · publicações · dependências | Avaliação |
|---|---|---|
| [Font Awesome Free](https://fontawesome.com/license/free) | 7.3.1 · 15/07/26 · 3 · 0 | Cobertura ampla. Separar SVG CC BY 4.0, fontes OFL 1.1 e código MIT. Não incorporar o kit inteiro. |
| [Lucide](https://lucide.dev/) | 1.96.0 · 23/12/26 · 113 · 0 | ISC do pacote, conferir avisos de origem. Traços simples, módulos elimináveis, cadência alta. |
| [Tabler](https://tabler.io/icons) · @tabler/icons | 3.62.0 · 24/12/26 · 29 · 0 | MIT. Ampla seleção com traços uniformes. Assim como Lucide declara sideEffects falso. |
| [Phosphor](https://phosphoricons.com/) · @phosphor-icons/core | 2.1.1 · 29/03/24 · 0 · 0 | MIT. Vários pesos, pouca atividade recente nesse pacote. |
| [Heroicons](https://heroicons.com/) | 2.2.0 · 18/11/24 · 0 · 0 | MIT. SVG avulso adequado a controles simples. Sem publicação recente no pacote consultado. |
| [Bootstrap Icons](https://icons.getbootstrap.com/) | 1.13.2 · 08/10/26 · 1 · 0 | MIT. SVG independente do framework. Evitar fonte completa. |

Para redistribuição, inclusive comercial, conservar avisos e textos de licença aplicáveis, verificar NOTICE e atribuições dos ativos efetivamente usados. Uma licença do código não cobre automaticamente marcas, temas comerciais ou dados. Reavaliar dependências, histórico de correções, compatibilidade e bundle por importação antes da adoção. Um wrapper só se justifica para compartilhar comportamento real entre usos. Carregar uma função pesada sob demanda se puder falhar sem bloquear consulta ou download.

## Formulários e acessibilidade

Aplicar [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [rótulos e instruções](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions) e [APG para combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/). O seletor nativo com label mantém busca por teclado, toque e foco. Botões agrupados expõem período em meses e estado pressionado, com resultados anunciados. CSS usa os tokens dos temas, foco visível e quebra em telas estreitas. Sem JavaScript o HTML mantém acesso à série, fonte, perfil, mês e exemplo.

Não há envio, dados pessoais ou upload. Para novos formulários, começar com tipos e restrições HTML, autocomplete pertinente, instruções associadas, fieldset e legend. Acrescentar validação customizada só para regras entre campos. Identificar o erro em texto junto ao campo, associar descrição, preservar a entrada, anunciar o resumo e orientar o foco até a correção. Conferir estados de espera, falha e repetição, inclusive sem mouse. Um combobox pesquisável requer testes de setas, Escape, Enter, foco e anúncio da seleção. Para anexos, usar input file com limites claros e validação do conteúdo no destino. Isso exigiria um serviço fora da API estática.

## Contratos automatizados

O [catálogo](https://indices.jcem.pro/api/v1/constantes.json) é gerado da mesma estrutura que os caminhos de séries e perfis. A promoção confronta os arquivos inteiros, as matrizes recalculadas, o catálogo, os links e a lista permitida. [JSON Schema 2020-12](https://json-schema.org/specification) seria útil para validadores independentes de tipos e estruturas. Não cobre sozinho a sobreposição histórica, o calendário, os hashes e a recomposição numérica. [OpenAPI](https://spec.openapis.org/oas/) agrega valor se houver geração de clientes ou operações parametrizadas. Neste conjunto de GETs fixos, dois documentos manuais acrescentariam fontes divergentes. Se houver demanda externa, gerá-los do contrato existente e validar exemplos positivos e negativos na CI.
