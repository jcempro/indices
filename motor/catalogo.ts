import { razao, mediaNivel } from './calculo.ts';
import { preparar, projetar } from './cruzamento.ts';
import experimento from '../config/pilotos.json' with { type: 'json' };
import cfg from '../config/indicadores.json' with { type: 'json' };
import coleta from '../config/coleta.json' with { type: 'json' };
import fontes from '../config/complementos.json' with { type: 'json' };
import { arredondar, escala, exigir, mes } from './calculo.ts';
import { treinarJanelas } from './aprender.ts';
import { selecionar, tolerancia } from './selecao.ts';
import { urlSGS } from './fontes.ts';
import { metodo, nomes } from './modelos.ts';
import { todas, type validarEntrega } from './pacote.ts';
import { urlFocus, type Extras } from './complementos.ts';

type Selecao = ReturnType<typeof selecionar>;

export function resumirTeste({ teste, unidade }: Selecao) {
	if (!teste) return null;
	const fator = unidade === '%' ? 1 : 100;
	return {
		n: teste.cortes,
		...Object.fromEntries(
			teste.erros.map(({ prazo, regra, base, acertos }) => {
				const ganho = base[0] === 0 ? null : 1 - regra[0] / base[0];
				exigir(
					Number.isFinite(regra[0]) &&
						(ganho === null || Number.isFinite(ganho)),
					'Desempenho inválido',
				);
				return [
					prazo,
					{
						mae: arredondar(regra[0] * fator, 6),
						ganho: ganho === null ? null : arredondar(ganho, 6),
						acertos,
						aprovado: acertos === teste.cortes,
					},
				];
			}),
		),
	};
}
type Indices = Record<string, ReturnType<typeof resumirTeste>>;
const desempenho = (indices: Indices) => ({
	versao: 1,
	unidade: 'pp',
	tolerancia,
	indices,
});

// Recebe apenas bases já conferidas. O mesmo contrato rege montagem e promoção.
export function catalogar(
	{ pacote, auditoria }: ReturnType<typeof validarEntrega>,
	extras: Extras,
) {
	const dados = { ...extras.series, ...todas(pacote) };
	const base = preparar(dados);
	const arquivos = new Map<string, unknown>();
	const selecoes: Record<string, Selecao> = {};
	const indices: Indices = {};
	const diagnosticos = { ...auditoria };
	const catalogo = Object.entries(nomes).map(([id, nome]) => {
		const x = dados[id];
		const extra = fontes[id as keyof typeof fontes];
		const bolsa = Object.hasOwn(cfg.bolsas, id);
		const sgs =
			extra ? extra.sgs
			: bolsa ? null
			: Number(id);
		const origem =
			bolsa ? 'CVM · ODbL' : (extra?.origem ?? 'BCB · SGS');
		const produtor =
			extra?.origem.split(' · ')[0] ??
			coleta.produtores[id as keyof typeof coleta.produtores];
		exigir(produtor, 'Produtor ausente ' + id);
		const canal = bolsa ? 'CVM' : 'BCB';
		const fonte =
			!x ? null
			: id === 'focus' ? urlFocus(mes(x.m), mes(x.m))
			: sgs === null ? cfg.provedores.cvm
			: urlSGS(sgs, mes(x.m) - 1, mes(x.m));
		const serie = x ? 'api/v1/series/' + id + '.json' : null;
		const perfil = serie ? serie + '#/Machinelearning' : null;
		if (x && serie) {
			exigir(
				fonte && fonte.startsWith('https://'),
				'Fonte ausente ' + id,
			);
			const unidade = escala(id);
			const meta = {
				versao: cfg.versao,
				id,
				origem,
				m: x.m,
				t: x.t,
				controle: extra ? extras.h : pacote.h,
			};
			const valores = x.a.map((v) => v / unidade);
			const taxas =
				razao(id) ?
					valores.slice(1).map((v, i) => v / valores[i] - 1)
				:	valores;
			const janelas =
				extra ? treinarJanelas(taxas, mediaNivel(id)) : auditoria[id];
			const selecao = selecionar(id, taxas, x.m);
			selecoes[id] = selecao;
			diagnosticos[id] = janelas;
			const resumo = resumirTeste(selecao);
			const prazos =
				experimento.perfis[id as keyof typeof experimento.perfis];
			const piloto =
				dados.ptax &&
				prazos?.map((perfil) => ({
					...perfil,
					valor: projetar(
						base,
						id,
						base[id].x.length,
						perfil.prazo,
						perfil.metodo,
					),
				}));
			indices[id] = resumo;
			const {
				versao,
				unidade: unidadeEstimativa,
				escolha,
				referencia,
				estimativas,
			} = selecao;
			exigir(
				janelas && Object.keys(janelas).length,
				'Aprendizado ausente ' + id,
			);
			arquivos.set(serie, {
				...meta,
				escala: unidade,
				a: x.a,
				Machinelearning: {
					vence: x.t + cfg.validadeMs,
					...(piloto?.length ?
						{
							piloto: {
								versao: 1,
								emValidacao: true,
								unidadeErro: 'pp',
								estimativas: piloto,
							},
						}
					:	{}),
					selecao: {
						versao,
						unidade: unidadeEstimativa,
						escolha,
						referencia,
						estimativas,
					},
					desempenho: desempenho({ [id]: resumo }),
				},
			});
		}
		return {
			id,
			nome,
			escala: escala(id),
			metodo: metodo(id),
			disponivel: !!x,
			origem,
			...(sgs === null ? {} : { sgs }),
			...(id === 'focus' ?
				{
					unidade:
						'fração, mediana Focus IPCA 12 meses, última pesquisa do mês',
					natureza: 'expectativa de mercado',
					licenca: 'ODbL 1.0',
				}
			:	{}),
			...(razao(id) ?
				{
					unidade:
						id === 'ptax' ?
							'R$/US$ na série, variação nas matrizes'
						:	'nível na série, variação nas matrizes',
				}
			:	{}),
			aprendizado: !!perfil,
			produtor,
			canal: x ? canal : null,
			fonte,
			serie,
			perfil,
			m: x?.m ?? null,
			t: x?.t ?? null,
			...(bolsa ? { moeda: 'BRL' } : {}),
			...(id === 'ifix' ?
				{ documentacao: coleta.documentacaoIFIX }
			:	{}),
		};
	});
	const constantes = {
		versao: cfg.versao,
		unidade: 'fração',
		validadeMs: cfg.validadeMs,
		provedores: cfg.provedores,
		catalogo,
		Machinelearning: { desempenho: desempenho(indices) },
	};
	arquivos.set('api/v1/constantes.json', constantes);
	return { arquivos, catalogo, dados, selecoes, diagnosticos };
}
