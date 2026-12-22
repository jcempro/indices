# Estudos e fronteiras de uso

## Modelos da issue 1 e I5–9

JSONs UTF-8 compactos mensal e anual, ordenados em 120 meses e 10 blocos consecutivos de 12, última competência explícita. Catálogo de 17 códigos. Identificar fração, escala, moeda, metodologia e disponibilidade. Recusar janelas incompletas para cálculo, indicar insuficiência. Orçamento em bytes é estimativa, medir a serialização. Calcular média, mediana, desvio padrão populacional, mínimo, máximo e variância populacional nas últimas 60/120 observações mensais e de novo em 5/10 anuais. Sem inventar limites não homologados.

Compor inflação (IPCA, INPC, IGP-M, IGP-DI, IPC-Fipe, IPCA-15 e INCC-M), TR, Selic, CDI, poupança e retornos Ibovespa, S&P 500 BRL, IFIX e IDIV por produto de fatores menos um. Equivalente mensal pela raiz do produto. Desemprego PNAD usa média dos níveis observados. IBC-Br usa razão de níveis comparáveis nos extremos. Só habilitar cada série com método e direitos confirmados. I8, tábua atuarial, permanece estudo de longevidade do consumidor, fora do domínio econômico. Nenhum dado pessoal do plano é entrada.

### Séries complementares

`api/v1/complementos.json` contém v=1, series por id com m/t/a e h sobre os dois campos anteriores. A [tabela de fontes](../config/complementos.json) identifica os códigos SGS. Publicar exclusivamente o mês fechado, com até dois meses de defasagem. Vale o calendário datas do indicador quando presente. Respeitar o intervalo de cada matriz. IBC-Br sem ajuste sazonal usa níveis em escala 100000 e 121 pontos para obter 120 variações. PNAD usa o trimestre móvel terminado no mês. A TR mensal exige os dois extremos no primeiro dia, escala 1000000. Manter a TR anterior separada. As demais escalas constam do catálogo. Rejeitar lacunas e revisões automáticas mesmo quando a fonte atualizar a base. Reconciliar a revisão separadamente.

## I18–22 · composição e aprendizagem

Compor inflação e adicional anual parametrizado sobre os mesmos meses. A adaptação v1 conserva o parâmetro do consumidor de 45% da Selic anual equivalente truncado para múltiplos de 25 pontos-base e combina os fatores mensais. Retornar pontos-base e taxa mensal. A escolha comercial, proxies, cenários, estresses e compensação anual dos choques pertencem ao simulador.

Produzir por série e janela o desvio populacional de log-retornos limitados, MAD original, inclinação de primeira ordem estável em (−1,1) e sinal condicional. Limitar influência a 3,5 MAD/0,6745 em torno da mediana. Sinal dos três últimos meses contra centro limitado, ponderado pela persistência e limitado pelo menor entre MAD e desvio. Sem dispersão, amostra insuficiente ou ganho comprovado, sinal zero. Avaliação cronológica em até 36 cortes, mínimo 12, horizontes de 1 e 12 meses. Exigir menor erro absoluto médio nos dois, erros de ambos os sinais, sem piora de viés absoluto, frequência ou excesso positivo médio. Conservar resultados rejeitados. Sobreposição não constitui independência. Sem treino no navegador.

## I23–29 · experimentos

Experimento 1 isolado em dev. Fixar antes do ensaio os [parâmetros](../config/estudos.json). Alinhar pelo mês, calcular juros reais pelo quociente de fatores e recompor o nominal uma vez. Usar 60 meses passados como base geométrica e comparar com o perfil de produção recalculado no corte e com o candidato de regime. Confirmar direção nos dois últimos anos ante a mediana dos cinco anos, limitar por MAD e pelos dois desvios, máximo 0,0025 por mês e 0,02 no período em log. Meia-vida de seis meses. Para 12, 24 e 36 meses usar alvos consecutivos sem sobreposição no mesmo prazo. Dobrar o peso do erro de subestimação de inflação ou superestimação de retorno. Reportar também MAE, viés, extremos e inversões de sinal. Os prazos e séries compartilham dados. Não há independência estatística entre comparações. Nenhuma hipótese ou margem entra no boletim.

Transferir comparação com referência constante, controles I19–22, reversão, persistência em anos sucessivos, erros direcionais, perdas assimétricas e composição de juros reais em meses alinhados. Separar estudos de produção, treino de teste, observação de hipótese e erro de margem de proteção. Fixar parâmetros antes do teste, registrar custos, limites, contraprovas, dissipação e resultados desfavoráveis. Sem inserir cenários sintéticos ou níveis estrangeiros no histórico. Não promover candidatos automaticamente.

I23–27 mantêm localmente suficiência, reservas, impostos, efeitos de ordem, viés prejudicial ao plano e sonhos. I28–29 transferem apenas recortes históricos e métricas genéricas. Revisões de aportes, fluxos realizados, vencimentos, picos, alvo real e contraprova em centavos dependem das regras e dados privados do consumidor.
