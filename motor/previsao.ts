import { razao, mediaNivel } from './calculo.ts';
// Experimento 2. O ajuste ridge também é usado pelos pilotos da API.
import cfg from '../config/previsao.json' with { type: 'json' };
import {
	dataMes,
	escala,
	exigir,
	media,
	mediana,
	mes,
	soma,
	variancia,
} from './calculo.ts';
import { acertou, selecionar } from './selecao.ts';
import type { Serie } from './pacote.ts';

const atributos = (x: number[], i: number) => [
	x[i - 1],
	x[i - 2],
	x[i - 12],
	media(x.slice(i - 3, i)),
	media(x.slice(i - 12, i)),
];

// Prever diretamente a média do bloco futuro. Intercepto sem penalização.
function ridge(x: number[], h: number) {
	const linhas: number[][] = [],
		alvo: number[] = [];
	for (
		let i = Math.max(12, x.length - h - cfg.janelaRidge + 1);
		i + h <= x.length;
		i++
	) {
		linhas.push(atributos(x, i));
		alvo.push(media(x.slice(i, i + h)));
	}
	return ajustarRidge(
		linhas,
		alvo,
		atributos(x, x.length),
		cfg.penalidadeRidge,
	);
}
export function ajustarRidge(
	linhas: number[][],
	alvo: number[],
	entrada: number[],
	penalidade: number,
) {
	const novo = entrada.slice();
	const centro = media(alvo);
	const colunas = novo.map((v, j) => {
		const a = linhas.map((l) => l[j]);
		const m = media(a),
			d = Math.sqrt(variancia(a)) || 1;
		novo[j] = (v - m) / d;
		return a.map((t) => (t - m) / d);
	});
	const produto = (a: number[], b: number[]) =>
		media(a.map((v, k) => v * b[k]));
	const y = alvo.map((v) => v - centro);
	// Matriz de covariância com diagonal estritamente regularizada.
	const A = colunas.map((a, i) => [
		...colunas.map(
			(b, j) => produto(a, b) + (i === j ? penalidade : 0),
		),
		produto(a, y),
	]);
	for (let i = 0; i < A.length; i++) {
		const p = A[i][i];
		exigir(p > 0, 'Regressão singular');
		A[i] = A[i].map((v) => v / p);
		for (let j = 0; j < A.length; j++) {
			if (i === j) continue;
			const f = A[j][i];
			A[j] = A[j].map((v, k) => v - f * A[i][k]);
		}
	}
	return centro + soma(novo.map((v, i) => v * A[i].at(-1)!));
}

type Valores = Record<string, number>;
type Registro = {
	data: string;
	observado: number;
	previsoes: Valores;
	escolha: string;
	raio: number | null;
};
export const metodos = [
	'producao',
	'referencia',
	...cfg.candidatos,
	'seletor',
];

function alternativas(
	x: number[],
	h: number,
	nivel: boolean,
	controle: { base: number; valor: number },
) {
	const converter = (v: number) => (nivel ? v : Math.expm1(h * v));
	const valores: Valores = {
		producao: controle.valor,
		referencia: controle.base,
		ultimo: converter(x.at(-1)!),
		sazonal: converter(media(x.slice(-12).slice(0, h))),
		suave: converter(x.reduce((s, v) => s + cfg.alpha * (v - s))),
		ridge: converter(ridge(x, h)),
	};
	valores.media = media(cfg.combinacao.map((k) => valores[k]));
	exigir(
		Object.values(valores).every(Number.isFinite),
		'Projeção inválida',
	);
	return valores;
}

function medidas(amostra: Registro[], k: string) {
	const erros = amostra.map((r) => r.previsoes[k] - r.observado);
	return {
		mae: media(erros.map(Math.abs)),
		vies: media(erros),
		maximo: Math.max(...erros.map(Math.abs)),
		acertos: amostra.filter((r) =>
			acertou(r.previsoes[k], r.observado),
		).length,
	};
}

function escolher(passado: Registro[]) {
	if (passado.length < cfg.minAvaliacoes) return 'producao';
	const base = medidas(passado, 'producao');
	let melhor = 'producao',
		limite = base.mae;
	for (const k of cfg.candidatos) {
		const m = medidas(passado, k);
		if (
			m.mae < limite &&
			m.mae <= base.mae * (1 - cfg.reducaoMinima) &&
			m.acertos >= base.acertos
		) {
			melhor = k;
			limite = m.mae;
		}
	}
	return melhor;
}

export function simular(id: string, serie: Serie) {
	const bruto = serie.a.map((v) => v / escala(id));
	const taxas =
		razao(id) ?
			bruto.slice(1).map((v, k) => v / bruto[k] - 1)
		:	bruto;
	const nivel = mediaNivel(id),
		x = nivel ? taxas.map((v) => 100 * v) : taxas.map(Math.log1p);
	const n = x.length;
	const primeira = n - 12 - cfg.origens + 1;
	const registros: Record<number, Registro[]> = { 1: [], 12: [] };
	const inicio = Math.max(
		cfg.minimo,
		primeira - cfg.avaliacoes - 12 + 1,
	);
	for (let i = inicio; i < n; i++) {
		const data = dataMes(mes(serie.m) - n + i);
		const controle = selecionar(id, taxas.slice(0, i), data);
		for (const h of cfg.prazos) {
			if (i + h > n) continue;
			const lista = registros[h];
			// O rótulo de j só está fechado quando j + h <= i.
			const disponiveis = lista
				.slice(0, Math.max(0, lista.length - h + 1))
				.slice(-cfg.avaliacoes);
			const escolha = escolher(disponiveis);
			const previsoes = alternativas(
				x.slice(0, i),
				h,
				nivel,
				controle.estimativas.find((e) => e.prazo === h)!,
			);
			previsoes.seletor = previsoes[escolha];
			const erros = disponiveis
				.map((r) => Math.abs(r.previsoes.seletor - r.observado))
				.sort((a, b) => a - b);
			const raio =
				erros.length >= cfg.minAvaliacoes ?
					erros[Math.ceil(cfg.coberturaAlvo * erros.length) - 1]
				:	null;
			const futuro = x.slice(i, i + h);
			const observado =
				nivel ? media(futuro) : Math.expm1(soma(futuro));
			lista.push({ data, observado, previsoes, escolha, raio });
		}
	}
	const corte = primeira - inicio;
	exigir(
		corte >= 0 &&
			registros[12].length - corte === cfg.origens &&
			registros[1].length - corte ===
				cfg.origens + cfg.adicionaisMensais,
		'Janela insuficiente',
	);
	return {
		mensal: registros[1].slice(corte, corte + cfg.origens),
		anual: registros[12].slice(corte),
		recente: registros[1].slice(corte + cfg.origens),
	};
}

export function medir(id: string, amostra: Registro[]) {
	const f = mediaNivel(id) ? 1 : 100;
	const metrica = Object.fromEntries(
		metodos.map((k) => {
			const m = medidas(amostra, k);
			return [
				k,
				{
					acertos: m.acertos,
					mae: f * m.mae,
					vies: f * m.vies,
					maximo: f * m.maximo,
				},
			];
		}),
	);
	const calibrados = amostra.filter((r) => r.raio !== null);
	return {
		metrica,
		trocas: amostra.filter((r) => r.escolha !== 'producao').length,
		intervalos: calibrados.length,
		cobertos: calibrados.filter(
			(r) => Math.abs(r.observado - r.previsoes.seletor) <= r.raio!,
		).length,
		largura:
			calibrados.length ?
				f * media(calibrados.map((r) => 2 * r.raio!))
			:	null,
	};
}

export function sintetizar(
	dados: Record<string, ReturnType<typeof medir>>,
) {
	const series = Object.values(dados);
	return Object.fromEntries(
		metodos.map((k) => {
			const pares = series.map((r) => [
				r.metrica.producao,
				r.metrica[k],
			]);
			const razoes = pares.flatMap(([a, b]) =>
				a.mae > 0 ? [b.mae / a.mae] : [],
			);
			return [
				k,
				{
					acertos: soma(pares.map(([, b]) => b.acertos)),
					ganhoMediano: razoes.length ? 1 - mediana(razoes) : null,
					melhor: pares.filter(([a, b]) => b.mae < a.mae).length,
					pior: pares.filter(([a, b]) => b.mae > a.mae).length,
					maiorErroAumentou: pares.filter(
						([a, b]) => b.maximo > a.maximo,
					).length,
				},
			];
		}),
	);
}
