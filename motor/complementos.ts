import { razao, mediaNivel } from './calculo.ts';
import cfg from '../config/indicadores.json' with { type: 'json' };
import fontes from '../config/complementos.json' with { type: 'json' };
import { dataMes, mes, fechado, exigir, escala } from './calculo.ts';
import { hash, type Serie } from './pacote.ts';
import { dataBCB } from './fontes.ts';
export type Extras = {
	v: 1;
	series: Record<string, Serie>;
	h: string;
};
type Linha = { data: string; valor: string; dataFim?: string };
export function urlFocus(inicio: number, fim: number) {
	const filtro =
		"Indicador eq 'IPCA' and Suavizada eq 'N' and baseCalculo eq 0 and Data ge '" +
		dataMes(inicio) +
		"-01' and Data lt '" +
		dataMes(fim + 1) +
		"-01'";
	return (
		cfg.provedores.focus +
		'?$filter=' +
		encodeURIComponent(filtro).replaceAll("'", '%27') +
		'&$select=Data,Mediana&$orderby=Data%20asc&$format=json'
	);
}
export function lerFocus(
	registros: { Data: string; Mediana: number }[],
	inicio: number,
	fim: number,
): Linha[] {
	const ultimas = new Map<number, Linha>();
	let anterior = '';
	for (const { Data, Mediana } of registros) {
		exigir(
			/^\d{4}-\d\d-\d\d$/.test(Data) &&
				Data > anterior &&
				new Date(Data).toISOString().slice(0, 10) === Data &&
				Number.isFinite(Mediana),
			'Registro Focus inválido',
		);
		const n = mes(Data.slice(0, 7));
		exigir(n >= inicio && n <= fim, 'Focus fora do período');
		ultimas.set(n, { data: dataBCB(n), valor: String(Mediana) });
		anterior = Data;
	}
	exigir(
		ultimas.size === fim - inicio + 1 &&
			Number(anterior.slice(-2)) >= 24,
		'Focus incompleto',
	);
	return [...ultimas.values()];
}
export function lerSGS(
	id: string,
	linhas: Linha[],
	t: number,
): Serie {
	const a: number[] = [];
	let ultimo = -1;
	for (const { data, valor, dataFim } of linhas) {
		exigir(/^\d\d\/\d\d\/\d{4}$/.test(data), 'Data inválida');
		if (id === 'tr' && !data.startsWith('01/')) continue;
		const n = mes(data.slice(6) + '-' + data.slice(3, 5));
		// A SGS 226 também traz períodos curtos referentes ao dia primeiro.
		if (id === 'tr' && dataFim !== dataBCB(n + 1)) continue;
		exigir(
			data === dataBCB(n) && (ultimo < 0 || n === ultimo + 1),
			'Ordem ou lacuna em ' + data,
		);
		exigir(
			typeof valor === 'string' && /^-?\d+(\.\d+)?$/.test(valor),
			'Número inválido',
		);
		const v = (Number(valor) * escala(id)) / (razao(id) ? 1 : 100);
		exigir(
			Math.abs(v - Math.round(v)) < 1e-6,
			'Escala incompatível ' + valor,
		);
		a.push(Math.round(v));
		ultimo = n;
	}
	exigir(
		ultimo >= fechado(t) - 2 && ultimo <= fechado(t),
		'Corte inválido',
	);
	return { m: dataMes(ultimo), t, a };
}
export function validarExtras(
	x: Extras,
	agora = Date.now(),
	historico = false,
	anterior = false,
) {
	exigir(
		x.v === 1 && x.h === hash({ v: x.v, series: x.series }),
		'Integridade complementar',
	);
	const ids =
		(
			anterior &&
			x.h ===
				'158f4d57faba715495e9a710cb27d2dfbed51e7a964c27d61a94680a86bcfb88'
		) ?
			Object.keys(x.series)
		:	Object.keys(fontes);
	exigir(
		Object.keys(x.series).length === ids.length,
		'Catálogo divergente',
	);
	for (const id of ids) {
		const s = x.series[id];
		exigir(
			s &&
				Number.isSafeInteger(s.t) &&
				s.t > 0 &&
				s.t <= agora &&
				(historico || agora - s.t < cfg.validadeMs),
			'Coleta complementar vencida ' + id,
		);
		exigir(
			mes(s.m) <= fechado(s.t) && mes(s.m) >= fechado(s.t) - 2,
			'Corte inválido ' + id,
		);
		exigir(
			Array.isArray(s.a) &&
				s.a.length >= (razao(id) ? 121 : 120) &&
				s.a.every(
					(v) =>
						Number.isSafeInteger(v) &&
						(razao(id) ?
							v > 0
						:	v > -escala(id) &&
							v <= escala(id) &&
							(!mediaNivel(id) || v >= 0)),
				),
			'Amostra inválida ' + id,
		);
	}
	return x.series;
}
export function reconciliar(
	id: string,
	anterior: Serie,
	proposta: Serie,
) {
	const delta = mes(proposta.m) - mes(anterior.m);
	const fim = proposta.a.length - delta;
	exigir(
		delta >= 0 && fim >= 2 && proposta.t >= anterior.t,
		'Regressão ' + id,
	);
	const qtd = Math.min(anterior.a.length, fim);
	exigir(
		anterior.a
			.slice(-qtd)
			.every((v, i) => v === proposta.a[fim - qtd + i]),
		'Revisão ' + id,
	);
	if (
		!delta &&
		Math.floor(proposta.t / 86400000) ===
			Math.floor(anterior.t / 86400000)
	)
		return anterior;
	return {
		...proposta,
		a: [...anterior.a, ...proposta.a.slice(fim)],
	};
}
