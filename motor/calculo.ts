import cfg from '../config/indicadores.json' with { type: 'json' };

export const razao = (id: string) =>
	['ibc', 'ptax', 'icbr', 'agro', 'metal', 'energia'].includes(id);
export const mediaNivel = (id: string) =>
	['pnad', 'difusao', 'focus'].includes(id);
export const escala = (id: string) =>
	(cfg.excecoesEscala as Record<string, number>)[id] ?? cfg.escala;
export const arredondar = (n: number, casas = 12) =>
	Number(n.toFixed(casas));
export const soma = (x: number[]) => x.reduce((s, n) => s + n, 0);
export const media = (x: number[]) => soma(x) / x.length;
export function mediana(x: number[]) {
	const a = x.toSorted((u, v) => u - v);
	return (
		(a[Math.floor((a.length - 1) / 2)] +
			a[Math.floor(a.length / 2)]) /
		2
	);
}
export function variancia(x: number[]) {
	const centro = media(x);
	return media(x.map((n) => (n - centro) ** 2));
}
export function exigir(ok: unknown, motivo: string): asserts ok {
	if (!ok) throw new Error(motivo);
}
export function fator(x: number[]) {
	exigir(
		x.length > 0 && x.every((n) => Number.isFinite(n) && n > -1),
		'Taxas inválidas',
	);
	const f = x.reduce((p, r) => p * (1 + r), 1);
	exigir(Number.isFinite(f) && f > 0, 'Fator fora da faixa');
	return f;
}
export function resumo(x: number[]) {
	exigir(x.length >= 12, 'Histórico insuficiente');
	const g = fator(x),
		mensal = g ** (1 / x.length) - 1,
		anual = g ** (12 / x.length) - 1;
	const recente = fator(x.slice(-12));
	return [
		mensal,
		anual,
		media(x),
		mediana(x),
		recente - 1,
		x.length < 24 ? null : recente - fator(x.slice(-24, -12)),
		1 - 1 / (1 + anual),
		mensal,
		recente ** (1 / 12) - 1,
	].map((n) => (n === null ? null : arredondar(n)));
}
export function compor(
	inflacao: number[],
	juros: number[],
	{ participacao, passoPb } = cfg.composicao,
) {
	exigir(
		inflacao.length === juros.length &&
			Number.isFinite(participacao) &&
			participacao >= 0 &&
			Number.isSafeInteger(passoPb) &&
			passoPb > 0,
		'Parâmetros incompatíveis',
	);
	const n = juros.length,
		anual = fator(juros) ** (12 / n) - 1;
	const pb =
		passoPb *
		Math.floor(arredondar((anual * participacao * 10000) / passoPb));
	exigir(
		Number.isSafeInteger(pb) && pb >= 0,
		'Adicional fora do contrato',
	);
	return [
		pb,
		arredondar(
			fator(inflacao) ** (1 / n) * (1 + pb / 10000) ** (1 / 12) - 1,
		),
	];
}
export function mes(m: string) {
	exigir(/^\d{4}-(0[1-9]|1[012])$/.test(m), 'Competência inválida');
	return Number(m.slice(0, 4)) * 12 + Number(m.slice(5)) - 1;
}
export const dataMes = (n: number) =>
	Math.floor(n / 12) + '-' + String((n % 12) + 1).padStart(2, '0');
export function fechado(agora: number) {
	const d = new Intl.DateTimeFormat('sv-SE', {
		timeZone: 'America/Sao_Paulo',
		year: 'numeric',
		month: '2-digit',
	}).format(agora);
	return mes(d) - 1;
}
export function descrever(x: number[]) {
	exigir(
		x.length > 0 && x.every(Number.isFinite),
		'Amostra inválida',
	);
	const v = variancia(x);
	return [
		media(x),
		mediana(x),
		Math.sqrt(v),
		Math.min(...x),
		Math.max(...x),
		v,
	].map((n) => arredondar(n));
}
