# Publicação por branch

A fonte de desenvolvimento fica em dev. A raiz de main contém o site, a API estática, a licença, uma apresentação, o workflow e o identificador da fonte aprovada. O Pages acompanha a raiz de main no domínio configurado. A publicação local lança a implantação automática do GitHub. A atualização semanal solicita a montagem de Pages com permissão própria após a promoção. Não ativar um segundo cron.

## Preparação

Usar clone com todo o histórico e origin atualizado. A CI restaura os dados de main sobre a revisão indicada em .github/source-revision numa branch de coleta descartável. Copiar operacao/dependencias.json para package-lock.json em ambiente limpo e usar npm ci --ignore-scripts. O workflow verifica o pacote e executa testes antes de promover. O despacho manual começa em modo ensaio.

## Promoção assistida

Com a revisão de dev já commitada, use Node 24 e defina `INDICES_BUILD_CI=1` ao executar `npm run publish`. O hook exige índice igual a HEAD, materializa os arquivos versionados em pasta nova na raiz e instala o lock da CI com scripts de instalação desativados. A pasta de montagem é descartada. Edições locais e dependências de trabalho permanecem intactas. Confira antes se dados/ contém as coletas vigentes de main, pois a promoção rejeita retrocesso. Sem a variável, o build local de desenvolvimento usa a árvore de trabalho. No Actions a branch de coleta já faz o isolamento e inclui os dados revalidados.

Executar npm run check e npm run publish em dev revisada. Conferir a troca de __tmp__pages.txt, que aponta para uma pasta imutável. Executar scripts/testar-worker.mjs e scripts/testar-legado.mjs com Node e essa pasta. node scripts/promover.ts ensaiar reconstrói a árvore permitida com índice Git isolado. Após conferência, node scripts/promover.ts preparar envia uma branch temporária paginas com o conteúdo aprovado. Conferir o SHA remoto, as rotas, o domínio, as diferenças e a ausência de conteúdo privado. Somente com autorização usar node scripts/promover.ts promover SHA. O comando compara árvore e pai e envia sem força. Sem diferença de árvore, nenhuma publicação.

## Recuperação

Se a coleta falhar, manter o último conjunto e sua data. Nunca ajustar timestamps de fontes não verificadas. Se a implantação falhar, conferir a revisão, solicitar outra montagem ou reconstituir com a última fonte válida e as séries vigentes em outra branch. Comparar com o histórico e o piso independente e repetir o procedimento. Não avançar o consumidor durante recuperação. Conferir HTTPS, CORS, resumos, controle paralelo e vigência nos dois ambientes.
