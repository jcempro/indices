import { razao, mediaNivel } from './calculo.ts';
import cfg from '../config/indicadores.json' with { type: 'json' };
import {
	dataMes,
	descrever,
	escala,
	exigir,
	fator,
	media,
	mes,
} from './calculo.ts';
import { todas, type Base, type Serie } from './pacote.ts';

export const nomes: Record<string, string> = {
	...cfg.sgs,
	...cfg.bolsas,
	...cfg.adicionais,
};
export const metodo = (id: string) =>
	mediaNivel(id) ? 'média de níveis'
	: razao(id) ? 'razão de níveis'
	: 'retorno composto';
export function agregar(id: string, x: number[]) {
	exigir(
		x.every(Number.isFinite) && x.length === (razao(id) ? 13 : 12),
		'Bloco anual incompleto',
	);
	if (mediaNivel(id)) return media(x);
	if (razao(id)) {
		exigir(
			x.every((v) => v > 0),
			'Níveis inválidos',
		);
		return x[12] / x[0] - 1;
	}
	return fator(x) - 1;
}
export function modelos(
	base: Base,
	corte: string,
	extras: Record<string, Serie> = {},
) {
	const fim = mes(corte);
	const series: Record<string, Serie> = { ...extras, ...todas(base) };
	function arquivo(anual: boolean) {
		const n = anual ? 10 : 120,
			passo = anual ? 12 : 1;
		const datas = Array.from({ length: n }, (_, i) =>
			dataMes(fim - (n - i - 1) * passo),
		);
		const indicadores = Object.fromEntries(
			Object.keys(nomes).map((id) => {
				const x = series[id],
					esc = escala(id),
					inicio = razao(id) ? 121 : 120;
				const atraso = x ? Math.max(0, fim - mes(x.m)) : 0;
				const deslocamento = x ? mes(x.m) - fim + atraso : -1;
				if (
					!x ||
					deslocamento < 0 ||
					x.a.length - deslocamento < inicio
				)
					return [
						id,
						{
							estado: x ? 'insuficiente' : 'indisponível',
							serie: null,
							estatisticas: null,
						},
					];
				const fimSerie = x.a.length - deslocamento;
				const dados = x.a
					.slice(fimSerie - inicio, fimSerie)
					.map((v) => v / esc);
				const bloco = razao(id) ? 13 : 12;
				const valores =
					anual ?
						datas.map((_, i) =>
							agregar(id, dados.slice(i * 12, i * 12 + bloco)),
						)
					: razao(id) ? dados.slice(1).map((v, i) => v / dados[i] - 1)
					: dados;
				const escalaSaida = anual || razao(id) ? 1e12 : esc;
				const serie = valores.map((v) => Math.round(v * escalaSaida));
				exigir(
					serie.every(Number.isSafeInteger),
					'Estouro de escala',
				);
				const estatisticas = Object.fromEntries(
					[n / 2, n].map((k) => [k, descrever(valores.slice(-k))]),
				);
				return [
					id,
					{
						estado: 'disponível',
						nome: nomes[id],
						unidade: 'fração',
						...(atraso ?
							{
								inicio: dataMes(fim - atraso - 119),
								datas: datas.map((d) => dataMes(mes(d) - atraso)),
							}
						:	{}),
						escala: escalaSaida,
						metodo: metodo(id),
						serie,
						estatisticas,
					},
				];
			}),
		);
		return {
			versao: cfg.versao,
			periodicidade: anual ? 'anual' : 'mensal',
			inicio: dataMes(fim - 119),
			datas,
			unidade: 'fração',
			ordem: [
				'média',
				'mediana',
				'desvio populacional',
				'mínimo',
				'máximo',
				'variância populacional',
			],
			indicadores,
		};
	}
	return { mensal: arquivo(false), anual: arquivo(true) };
}
