import cfg from '../config/indicadores.json' with { type: 'json' };
import {
	arredondar,
	exigir,
	media,
	mediana,
	soma,
	variancia,
} from './calculo.ts';

const limitar = (v: number, max: number) =>
	Math.max(-max, Math.min(v, max));
export function estimar(amostra: number[]) {
	const centro = mediana(amostra),
		mad = mediana(amostra.map((n) => Math.abs(n - centro)));
	if (!mad || amostra.length < 12) return [0, 0, 0, 0];
	const a = amostra.map(
		(n) =>
			centro +
			limitar(
				n - centro,
				(cfg.treino.limiteMad * mad) / cfg.treino.normal,
			),
	);
	const x = a.slice(0, -1),
		y = a.slice(1),
		u = media(x),
		v = media(y),
		dp = Math.sqrt(variancia(a));
	const beta =
		media(x.map((n, i) => (n - u) * (y[i] - v))) / variancia(x);
	const rho = Math.abs(beta) < 1 ? beta : 0;
	return [
		dp,
		mad,
		rho,
		limitar((media(a.slice(-3)) - media(a)) * rho, Math.min(dp, mad)),
	];
}
export function metricas(erros: number[]) {
	return [
		media(erros.map(Math.abs)),
		erros.filter((x) => x > 0).length,
		media(erros.map((x) => Math.max(0, x))),
		media(erros),
		Math.min(...erros),
		Math.max(...erros),
	];
}
export function superior(base: number[], novo: number[]) {
	return (
		novo[0] < base[0] &&
		novo[1] <= base[1] &&
		novo[2] <= base[2] &&
		Math.abs(novo[3]) <= Math.abs(base[3]) &&
		novo[4] < 0 &&
		novo[5] > 0
	);
}
export function treinar(
	taxas: number[],
	janela: number,
	nivel = false,
) {
	exigir(
		cfg.janelas.includes(janela) &&
			taxas.length >= janela &&
			taxas.every((x) => (nivel ? x >= 0 : x > -1) && x <= 1),
		'Treino inválido',
	);
	// A PNAD mede uma taxa observada. O erro de uma média é expresso em pontos percentuais.
	const amostra =
		nivel ? taxas.map((v) => v * 100) : taxas.map(Math.log1p);
	const inicio = Math.max(
		Math.min(janela, 60),
		amostra.length - 11 - cfg.treino.maxCortes,
	);
	const cortes: {
		i: number;
		centro: number;
		rho: number;
		sinal: number;
	}[] = [];
	for (let i = inicio; i + 12 <= amostra.length; i++) {
		const passado = amostra.slice(Math.max(0, i - janela), i);
		const [, , rho, sinal] = estimar(passado);
		cortes.push({ i, centro: media(passado), rho, sinal });
	}
	const erros = [1, 12].map((prazo) => {
		const avaliar = (ativo: boolean) =>
			metricas(
				cortes.map(({ i, centro, rho, sinal }) => {
					const deslocamento =
						ativo ? (sinal * (1 - rho ** prazo)) / (1 - rho) : 0;
					if (nivel)
						return (
							centro +
							deslocamento / prazo -
							media(amostra.slice(i, i + prazo))
						);
					return (
						Math.expm1(centro * prazo + deslocamento) -
						Math.expm1(soma(amostra.slice(i, i + prazo)))
					);
				}),
			);
		return { prazo, base: avaliar(false), candidato: avaliar(true) };
	});
	const aprovado =
		cortes.length >= cfg.treino.minCortes &&
		erros.every((e) => superior(e.base, e.candidato));
	const perfil = estimar(amostra.slice(-janela));
	if (!aprovado) perfil[3] = 0;
	return {
		perfil: perfil.map((n) => arredondar(n, 10)),
		cortes: cortes.length,
		aprovado,
		erros: cortes.length ? erros : [],
	};
}

export function treinarJanelas(taxas: number[], nivel = false) {
	return Object.fromEntries(
		cfg.janelas
			.filter((n) => n <= taxas.length)
			.map((n) => [n, treinar(taxas, n, nivel)]),
	);
}
