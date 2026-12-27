import cfg from '../config/indicadores.json' with { type: 'json' };
import origem from '../dados/origem.json' with { type: 'json' };
import {
	compor,
	escala,
	exigir,
	fechado,
	mes,
	resumo,
} from './calculo.ts';
import { treinarJanelas, type treinar } from './aprender.ts';
import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';

export type Serie = { m: string; t: number; a: number[] };
export type Base = {
	d: Record<string, Serie>;
	b?: Record<string, Serie>;
	r: unknown;
	p: unknown;
};
const codigos = Object.keys(cfg.sgs);
export const todas = (base: Base) => ({ ...base.d, ...base.b });
export const hash = (obj: unknown) =>
	createHash('sha256').update(JSON.stringify(obj)).digest('hex');
export function validarPiso(base: Base) {
	const series = todas(base);
	for (const [id, [quantidade, digest]] of Object.entries(
		origem.historico,
	)) {
		const x = series[id];
		exigir(x, 'Ausência de série histórica ' + id);
		const delta = mes(x.m) - mes(origem.competencia);
		const fim = x.a.length - delta;
		exigir(
			delta >= 0 &&
				fim >= Number(quantidade) &&
				hash(x.a.slice(fim - Number(quantidade), fim)) === digest,
			'Piso histórico violado ' + id,
		);
	}
}
export function validar(
	id: string,
	x: Serie,
	agora: number,
	exigirVigencia = true,
) {
	const sgs = codigos.includes(id);
	exigir(sgs || Object.hasOwn(cfg.bolsas, id), 'Código desconhecido');
	exigir(
		Number.isSafeInteger(x.t) &&
			x.t > 0 &&
			x.t <= agora &&
			(!exigirVigencia || agora - x.t < cfg.validadeMs),
		'Coleta inválida ou vencida ' + id,
	);
	exigir(mes(x.m) <= fechado(x.t), 'Mês aberto ' + id);
	exigir(
		Array.isArray(x.a) &&
			x.a.length >= (sgs ? 120 : 60) &&
			x.a.length <= 1440 &&
			x.a.every(
				(v) =>
					Number.isSafeInteger(v) &&
					v > -escala(id) &&
					v <= escala(id),
			),
		'Histórico inválido ' + id,
	);
}
export function preservar(base: Base, novo: Base) {
	for (const [id, x] of Object.entries(todas(base))) {
		const y = todas(novo)[id];
		exigir(
			y && y.t >= x.t,
			'Série removida ou coleta anterior ' + id,
		);
		const delta = mes(y.m) - mes(x.m),
			inicio = y.a.length - delta - x.a.length;
		exigir(
			delta >= 0 &&
				inicio >= 0 &&
				x.a.every((v, i) => y.a[i + inicio] === v),
			'Regressão histórica ' + id,
		);
	}
	for (const campo of ['p', 'r'] as const)
		exigir(
			base[campo] === null ||
				isDeepStrictEqual(base[campo], novo[campo]),
			'Referência sem conciliação',
		);
}
export function gerar(
	base: Base,
	agora = Date.now(),
	vigente = true,
) {
	exigir(
		Object.keys(base.d).length === 4 &&
			codigos.every((k) => Object.hasOwn(base.d, k)),
		'SGS incompleto',
	);
	exigir(
		!base.b ||
			Object.keys(base.b).every((k) => Object.hasOwn(cfg.bolsas, k)),
		'Bolsa inválida',
	);
	exigir(
		base.r === null && base.p === null,
		'Referência externa requer validação específica',
	);
	const auditoria: Record<
		string,
		Record<number, ReturnType<typeof treinar>>
	> = {};
	const o: Record<string, Record<number, number[]>> = {};
	const taxas: Record<string, number[]> = {};
	function grupo(g: Record<string, Serie>) {
		return Object.fromEntries(
			Object.entries(g).map(([id, x]) => {
				validar(id, x, agora, vigente);
				const serie = x.a.map((v) => v / escala(id));
				taxas[id] = serie;
				auditoria[id] = treinarJanelas(serie);
				o[id] = {};
				const j: Record<number, ReturnType<typeof resumo>> = {};
				for (const n of cfg.janelas.filter(
					(n) => n <= serie.length,
				)) {
					j[n] = resumo(serie.slice(-n));
					const modelo = auditoria[id][n];
					auditoria[id][n] = modelo;
					o[id][n] = modelo.perfil;
				}
				return [id, { m: x.m, t: x.t, a: x.a, j }];
			}),
		);
	}
	const d = grupo(base.d),
		b = grupo(base.b ?? {}),
		s: Record<number, number[]> = {};
	const atraso = mes(d['4390'].m) - mes(d['433'].m);
	exigir(atraso >= 0, 'Selic sem cobertura do corte');
	const juros = taxas['4390'].slice(0, taxas['4390'].length - atraso);
	for (const n of cfg.janelas) {
		exigir(juros.length >= n, 'Interseção insuficiente');
		s[n] = compor(taxas['433'].slice(-n), juros.slice(-n));
	}
	const conteudo = {
		v: cfg.versao,
		d,
		r: base.r,
		p: base.p,
		...(base.b ? { b } : {}),
		s,
		o,
	};
	const pacote = { ...conteudo, h: hash(conteudo) };
	exigir(
		Buffer.byteLength(JSON.stringify(pacote)) <= cfg.maxBytes,
		'Pacote excessivo',
	);
	return { pacote, auditoria };
}
export function conferir(
	bytes: Uint8Array,
	agora = Date.now(),
	vigente = true,
) {
	exigir(bytes.length <= cfg.maxBytes, 'Pacote excessivo');
	const { h, ...base } = JSON.parse(
		new TextDecoder('utf8', { fatal: true }).decode(bytes),
	);
	exigir(hash(base) === h, 'Integridade inválida');
	const resultado = gerar(base, agora, vigente);
	const { h: _, ...novo } = resultado.pacote;
	exigir(
		isDeepStrictEqual(base, novo),
		'Dados derivados divergentes',
	);
	return resultado;
}
export function validarEntrega(bytes: Uint8Array, vigente = true) {
	const resultado = conferir(bytes, Date.now(), vigente);
	validarPiso(resultado.pacote);
	return resultado;
}
