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
		const v = (Number(valor) * escala(id)) / (id === 'ibc' ? 1 : 100);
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
) {
	exigir(
		x.v === 1 && x.h === hash({ v: x.v, series: x.series }),
		'Integridade complementar',
	);
	exigir(
		Object.keys(x.series).length === Object.keys(fontes).length,
		'Catálogo divergente',
	);
	for (const id of Object.keys(fontes)) {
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
				s.a.length >= (id === 'ibc' ? 121 : 120) &&
				s.a.every(
					(v) =>
						Number.isSafeInteger(v) &&
						(id === 'ibc' ?
							v > 0
						:	v > -escala(id) &&
							v <= escala(id) &&
							(id !== 'pnad' || v >= 0)),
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
