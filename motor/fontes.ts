import cfg from '../config/indicadores.json' with { type: 'json' };
import { dataMes, escala, exigir, mes } from './calculo.ts';
import type { Serie } from './pacote.ts';

export type Amostra = Map<number, number>;
export function urlSGS(
	id: number | string,
	inicio: number,
	fim: number,
) {
	exigir(
		/^\d+$/.test(String(id)) && inicio <= fim,
		'Consulta SGS inválida',
	);
	return (
		cfg.provedores.sgs +
		id +
		'/dados?formato=json&dataInicial=' +
		dataBCB(inicio) +
		'&dataFinal=' +
		dataBCB(fim)
	);
}
export function normalizar(
	id: string,
	linhas: { data: string; dataFim?: string; valor: string }[],
) {
	exigir(
		Object.hasOwn(cfg.sgs, id) && Array.isArray(linhas),
		'SGS inválido',
	);
	const mapa: Amostra = new Map();
	for (const { data, dataFim, valor } of linhas) {
		exigir(/^\d\d\/\d\d\/\d{4}$/.test(data), 'Data inválida');
		if (id === '195' && !data.startsWith('01/')) continue;
		const n = mes(data.slice(6) + '-' + data.slice(3, 5));
		exigir(
			data.startsWith('01/') &&
				typeof valor === 'string' &&
				/^-?\d+(\.\d+)?$/.test(valor),
			'Observação inválida',
		);
		if (id === '195')
			exigir(dataFim === dataBCB(n + 1), 'Aniversário incompleto');
		const taxa = (Number(valor) * escala(id)) / 100;
		exigir(
			Math.abs(taxa - Math.round(taxa)) < 1e-8 &&
				taxa > -escala(id) &&
				taxa <= escala(id),
			'Escala inesperada',
		);
		exigir(
			!mapa.size || (mapa.has(n - 1) && !mapa.has(n)),
			'Ordem, lacuna ou duplicata',
		);
		mapa.set(n, Math.round(taxa));
	}
	return mapa;
}
export const dataBCB = (n: number) =>
	'01/' + dataMes(n).split('-').reverse().join('/');
export function cruzar(
	ipca: Amostra,
	indices: Record<string, string>,
) {
	const indice = (n: number) =>
		Number(indices[dataMes(n).replace('-', '')]);
	for (const [n, v] of ipca) {
		const a = indice(n - 1),
			b = indice(n);
		exigir(
			Number.isFinite(a) &&
				a > 0 &&
				Number.isFinite(b) &&
				b > 0 &&
				Math.abs((b / a - 1) * 10000 - v) <= 0.5 + 100 / a,
			'IPCA divergente do IBGE',
		);
	}
}
export function estender(
	x: Serie,
	amostra: Amostra,
	corte: number,
	t: number,
) {
	const ultimo = mes(x.m),
		inicio = ultimo - x.a.length + 1;
	exigir(
		t >= x.t &&
			corte >= ultimo &&
			amostra.has(ultimo - 1) &&
			amostra.has(ultimo),
		'Cobertura insuficiente',
	);
	for (const [n, v] of amostra) {
		if (n >= inicio && n <= ultimo)
			exigir(
				v === x.a[n - inicio],
				'Revisão conflitante em ' + dataMes(n),
			);
	}
	const a = x.a.slice();
	for (let n = ultimo + 1; n <= corte; n++) {
		exigir(amostra.has(n), 'Competência ausente');
		a.push(amostra.get(n)!);
	}
	const dia = (instante: number) =>
		new Date(instante).toISOString().slice(0, 10);
	return {
		a,
		m: dataMes(corte),
		t: corte === ultimo && dia(t) === dia(x.t) ? x.t : t,
	};
}
