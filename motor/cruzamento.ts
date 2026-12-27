import cfg from '../config/cruzamento.json' with { type: 'json' };
import {
	dataMes,
	escala,
	exigir,
	media,
	mediaNivel,
	mes,
	razao,
	soma,
} from './calculo.ts';
import { metricas } from './aprender.ts';
import { selecionar, acertou } from './selecao.ts';
import type { Serie } from './pacote.ts';
import { ajustarRidge } from './previsao.ts';

const painel = Object.values(cfg.blocos).flat();
const blocos: Record<string, string[]> = {
	individual: [],
	...cfg.blocos,
	completo: painel,
};
export const estrategias = [
	'producao',
	'ultimo',
	...Object.keys(blocos),
];
export function preparar(dados: Record<string, Serie>) {
	return Object.fromEntries(
		Object.entries(dados).map(([id, s]) => {
			const a = s.a.map((v) => v / escala(id)),
				taxas =
					razao(id) ? a.slice(1).map((v, j) => v / a[j] - 1) : a;
			const x =
				mediaNivel(id) ?
					taxas.map((v) => v * 100)
				:	taxas.map(Math.log1p);
			return [id, { taxas, x, inicio: mes(s.m) - x.length + 1 }];
		}),
	);
}
type Base = ReturnType<typeof preparar>;
export function projetar(
	base: Base,
	id: string,
	i: number,
	h: number,
	metodo: string,
) {
	const { x, inicio } = base[id];
	exigir(
		i >= 12 && i <= x.length && [1, 12].includes(h),
		'Origem inválida',
	);
	const converter = (v: number) =>
		mediaNivel(id) ? v : Math.expm1(h * v);
	if (metodo === 'ultimo') return converter(x[i - 1]);
	exigir(Object.hasOwn(blocos, metodo), 'Estratégia inválida');
	const externos = blocos[metodo].filter((k) => k !== id);
	const atributos = (j: number) => [
		x[j - 1],
		x[j - 2],
		x[j - 12],
		media(x.slice(j - 3, j)),
		media(x.slice(j - 12, j)),
		...externos.map((k) => {
			const outro = base[k];
			const t = inicio + j - 1 - cfg.atraso - outro.inicio;
			exigir(
				Number.isFinite(outro.x[t]),
				'Sem cobertura ' + k + ' em ' + dataMes(outro.inicio + t),
			);
			return outro.x[t];
		}),
	];
	// O mesmo início de treino para todas as combinações e o controle univariado.
	const inicioComum = Math.max(
		12,
		...painel.map((k) => base[k].inicio - inicio + cfg.atraso + 1),
	);
	const linhas: number[][] = [],
		y: number[] = [];
	for (
		let j = Math.max(inicioComum, i - h - cfg.janela + 1);
		j + h <= i;
		j++
	) {
		linhas.push(atributos(j));
		y.push(media(x.slice(j, j + h)));
	}
	exigir(y.length >= cfg.minimo, 'Treino insuficiente');
	const p = converter(
		ajustarRidge(linhas, y, atributos(i), cfg.penalidade),
	);
	exigir(Number.isFinite(p), 'Previsão cruzada inválida');
	return p;
}

type Ponto = {
	data: string;
	observado: number;
	previsoes: Record<string, number>;
};
export function avaliar(
	pontos: Ponto[],
	id: string,
	metodos = estrategias,
) {
	const f = mediaNivel(id) ? 1 : 100;
	return Object.fromEntries(
		metodos.map((k) => {
			const erros = pontos.map((p) => p.previsoes[k] - p.observado);
			const [mae, excessos, excesso, vies, min, max] =
				metricas(erros);
			return [
				k,
				{
					mae: mae * f,
					excessos,
					excesso: excesso * f,
					vies: vies * f,
					maximo: Math.max(-min, max) * f,
					acertos: pontos.filter((p) =>
						acertou(p.previsoes[k], p.observado),
					).length,
				},
			];
		}),
	);
}
type Medidas = ReturnType<typeof avaliar>;
export function apta(m: Medidas, k: string, controle = 'producao') {
	const a = m[k],
		b = m[controle];
	return (
		a.mae < b.mae &&
		a.mae <= b.mae * (1 - cfg.reducao) &&
		a.acertos >= b.acertos &&
		Math.abs(a.vies) <= Math.abs(b.vies) &&
		a.maximo <= b.maximo &&
		a.excessos <= b.excessos &&
		a.excesso <= b.excesso
	);
}
export function simularPainel(base: Base, id: string) {
	const { x, inicio, taxas } = base[id];
	const mensal: Ponto[] = [],
		anual: Ponto[] = [];
	for (
		let i = x.length - cfg.origens - cfg.posteriores;
		i < x.length;
		i++
	) {
		const data = dataMes(inicio + i - 1);
		const controle = selecionar(id, taxas.slice(0, i), data);
		for (const { prazo: h, valor } of controle.estimativas) {
			if (i + h > x.length) continue;
			const futuro = x.slice(i, i + h);
			const observado =
				mediaNivel(id) ? media(futuro) : Math.expm1(soma(futuro));
			const previsoes: Record<string, number> = { producao: valor };
			for (const k of estrategias.slice(1))
				previsoes[k] = projetar(base, id, i, h, k);
			(h === 1 ? mensal : anual).push({ data, observado, previsoes });
		}
	}
	const recente = mensal.splice(cfg.origens);
	exigir(
		anual.length === cfg.origens &&
			recente.length === cfg.posteriores,
		'Número de origens divergente',
	);
	const resultados = {
		mensal: avaliar(mensal, id),
		recente: avaliar(recente, id),
		anual: avaliar(anual, id),
	};
	const escolher = (m: Medidas) =>
		estrategias
			.slice(1)
			.filter((k) => apta(m, k))
			.sort((a, b) => m[a].mae - m[b].mae)[0] ?? null;
	// O período mais recente pode vetar a escolha mensal, nunca escolher um substituto.
	const mensalInicial = escolher(resultados.mensal);
	const piloto = {
		1:
			mensalInicial && apta(resultados.recente, mensalInicial) ?
				mensalInicial
			:	null,
		12: escolher(resultados.anual),
	};
	return {
		resultados,
		mensalInicial,
		piloto,
		origens: { mensal, recente, anual },
	};
}
