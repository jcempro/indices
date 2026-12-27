import cfg from '../config/indicadores.json' with { type: 'json' };
import coleta from '../config/coleta.json' with { type: 'json' };
import fontes from '../config/complementos.json' with { type: 'json' };
import { escala, exigir, mes } from './calculo.ts';
import { urlSGS } from './fontes.ts';
import { metodo, nomes } from './modelos.ts';
import { todas, type validarEntrega } from './pacote.ts';
import { type Extras } from './complementos.ts';

// Recebe apenas bases já conferidas. O mesmo contrato rege montagem e promoção.
export function catalogar(
	{ pacote, auditoria }: ReturnType<typeof validarEntrega>,
	extras: Extras,
) {
	const dados = { ...extras.series, ...todas(pacote) };
	const arquivos = new Map<string, unknown>();
	const catalogo = Object.entries(nomes).map(([id, nome]) => {
		const x = dados[id];
		const extra = fontes[id as keyof typeof fontes];
		const bolsa = Object.hasOwn(cfg.bolsas, id);
		const sgs = extra?.sgs ?? (bolsa ? null : Number(id));
		const origem =
			bolsa ? 'CVM · ODbL' : (extra?.origem ?? 'BCB · SGS');
		const produtor =
			extra?.origem.split(' · ')[0] ??
			coleta.produtores[id as keyof typeof coleta.produtores];
		exigir(produtor, 'Produtor ausente ' + id);
		const canal = bolsa ? 'CVM' : 'BCB';
		const fonte =
			!x ? null
			: sgs === null ? cfg.provedores.cvm
			: urlSGS(sgs, mes(x.m) - 1, mes(x.m));
		const serie = x ? 'api/v1/series/' + id + '.json' : null;
		const perfil =
			auditoria[id] ? 'api/v1/aprendizado/' + id + '.json' : null;
		if (x && serie) {
			exigir(
				fonte && fonte.startsWith('https://'),
				'Fonte ausente ' + id,
			);
			const meta = {
				versao: cfg.versao,
				id,
				origem,
				m: x.m,
				t: x.t,
				controle: extra ? extras.h : pacote.h,
			};
			arquivos.set(serie, { ...meta, escala: escala(id), a: x.a });
			if (perfil)
				arquivos.set(perfil, {
					...meta,
					metodo: cfg.treino,
					vence: x.t + cfg.validadeMs,
					medidas: [
						'MAE',
						'excessos',
						'excesso médio',
						'viés',
						'mínimo',
						'máximo',
					],
					janelas: auditoria[id],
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
			...(id === 'ibc' ?
				{ unidade: 'nível na série, variação nas matrizes' }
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
	};
	arquivos.set('api/v1/constantes.json', constantes);
	return { arquivos, catalogo, dados };
}
