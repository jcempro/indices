https://github.com/jcempro/indices/issues/1
2026-12-22T17:59:20Z · JeanCarloEM

# Estudo de caso a aplicar na API - Modelos JSON de indicadores econômicos: mensal e anual

## Conceito

Dois arquivos JSON independentes, minificados e codificados em UTF-8, armazenam séries históricas de **17 indicadores** e estatísticas descritivas pré-calculadas. Os valores percentuais são representados preferencialmente como **inteiros escalonados**, com metadados de escala, unidade, periodicidade e metodologia por indicador. Isso reduz dígitos sem perder a precisão previamente definida.

**Atenção:** os números abaixo são **orçamentos de dimensionamento**, não tamanhos exatos nem tetos garantidos. O tamanho definitivo depende do esquema fechado, dos limites de cada campo e da precisão das estatísticas. Índices de mercado são níveis de pontos; para comparabilidade percentual, os arquivos devem armazenar **retornos**, não níveis brutos.

## Indicadores selecionados (17)

| # | Indicador | Tratamento da série |
|---|---|---|
| 1 | IPCA | Variação percentual |
| 2 | INPC | Variação percentual |
| 3 | IGP-M | Variação percentual |
| 4 | IGP-DI | Variação percentual |
| 5 | IPC-Fipe | Variação percentual |
| 6 | Selic | Taxa efetiva no período, com convenção explícita |
| 7 | CDI | Taxa efetiva no período, com convenção explícita |
| 8 | TR | Variação percentual |
| 9 | IPCA-15 | Variação percentual |
| 10 | INCC-M | Variação percentual |
| 11 | IBC-Br | Variação percentual calculada sobre série definida |
| 12 | Taxa de desemprego (PNAD Contínua) | Taxa observada; **não** retorno composto |
| 13 | Ibovespa | Retorno percentual do índice |
| 14 | S&P 500 | Retorno percentual do índice; definir moeda e tratamento de dividendos |
| 15 | Poupança | Rendimento efetivo, calculado conforme regras aplicáveis em cada período, inclusive relação com Selic e TR |
| 16 | IFIX | Retorno percentual do índice |
| 17 | IDIV | Retorno percentual do índice |

## Modelo A: mensal

- **Matriz:** 120 meses × 17 indicadores = **2.040 valores**.
- **Cobertura:** últimos 120 meses, com datas de referência explícitas.
- **Estatísticas por indicador:** média aritmética, mediana, desvio-padrão, mínimo, máximo e variância, cada uma para janelas de 60 e 120 meses (**12 valores estatísticos por indicador; 204 no total**).
- **Estrutura sugerida:** `versao`, `periodicidade`, `datas`, `indicadores` (identificador, escala, unidade, convenção e série) e `estatisticas`.

### Dimensionamento ilustrativo

Usando até **6 caracteres por observação** como hipótese de orçamento:

- Dados: 2.040 × 6 = **12.240 bytes**.
- Vírgulas entre valores: 17 × 119 = **2.023 bytes**.
- Estatísticas: 204 valores; reservar aproximadamente **2.040 bytes** para seus números, **sem garantia de suficiência**.
- Separadores, chaves, identificadores, datas e metadados: reservar provisoriamente **2.000 a 3.000 bytes**.
- **Estimativa de planejamento: cerca de 18,3 a 19,3 KB decimais**, sem compressão adicional. Recomenda-se margem operacional; não interpretar como limite superior formal.

## Modelo B: anual

- **Matriz:** 10 anos × 17 indicadores = **170 valores**.
- **Cobertura:** dez períodos anuais correspondentes à série mensal, identificados por intervalo de datas. Definir se são anos civis completos ou blocos móveis de 12 meses.
- **Conversão correta:** para taxas efetivas mensais de rendimento ou retorno, a taxa anual equivalente é:

  `R_anual = produto(m=1..12, (1 + r_mensal)) - 1`

  onde `r_mensal` está em fração, não em percentual. **Não** somar taxas mensais nem aplicar a fórmula de capitalização indiscriminadamente a taxas de desemprego ou outros indicadores de nível.
- **Inflação:** acumular fatores mensais multiplicativamente.
- **Selic/CDI/poupança e índices de investimento:** compor os retornos efetivos mensais conforme a metodologia definida; observar datas e regras de remuneração da poupança.
- **Taxa de desemprego:** representar, por exemplo, média anual das taxas mensais, identificada como média e **não** taxa anualizada.
- **IBC-Br:** usar variação anual calculada a partir da série de referência definida; não confundir com composição de retornos financeiros.
- **Estatísticas:** média, mediana, desvio-padrão, mínimo, máximo e variância, calculadas sobre **5 e 10 observações anuais** (equivalentes às janelas de 60 e 120 meses), totalizando 204 valores estatísticos. As estatísticas anuais devem ser **recalculadas**, não convertidas diretamente das estatísticas mensais.

### Dimensionamento ilustrativo

- Dados: 170 × 6 = **1.020 bytes**.
- Vírgulas entre valores: 17 × 9 = **153 bytes**.
- Estatísticas: reservar provisoriamente **2.040 bytes** para 204 números.
- Separadores, chaves, identificadores, datas e metadados: **1.500 a 2.500 bytes**.
- **Estimativa de planejamento: cerca de 4,7 a 5,7 KB decimais**, sem compressão adicional; não é teto garantido.

## Comparação

| Critério | Mensal | Anual |
|---|---:|---:|
| Indicadores | 17 | 17 |
| Linhas/períodos | 120 | 10 |
| Observações | 2.040 | 170 |
| Estatísticas pré-calculadas | 204 | 204 |
| Janelas estatísticas | 60 e 120 meses | 5 e 10 anos |
| Tamanho ilustrativo | 18,3–19,3 KB | 4,7–5,7 KB |

## Requisitos para dimensionamento exato

1. Fixar identificadores, ordenação, nomes de propriedades e representação das datas.
2. Fixar a escala e os limites mínimo/máximo de **cada indicador** e de **cada estatística**.
3. Definir regras de arredondamento, tratamento de valores ausentes e convenções de sinais.
4. Definir período anual, fonte e metodologia de transformação de cada série.
5. Serializar um modelo canônico e calcular o limite de bytes em UTF-8, contando todos os delimitadores e metadados.

**Nota metodológica:** séries como desemprego e IBC-Br não são, em sua forma original, taxas de rendimento mensal. A equivalência anual deve respeitar a natureza econômica de cada indicador. Para a poupança, “real” aqui significa rendimento **efetivamente aplicável segundo as regras históricas**, não necessariamente rendimento descontado da inflação. Caso se queira retorno real descontado do IPCA, incluir explicitamente uma série derivada adicional.
