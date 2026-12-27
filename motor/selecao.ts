import { mediaNivel } from './calculo.ts';
import cfg from '../config/indicadores.json' with { type: 'json' };
import {
	dataMes,
	exigir,
	media,
	mes,
	soma,
	variancia,
} from './calculo.ts';
import { estimar, metricas, superior } from './aprender.ts';

const prazos = [1, 12];
const horizonte = 12,
	minimo = 60,
	testes = 24;
const { minCortes, maxCortes } = cfg.treino;
const decaimento = 2 ** (-1 / 3);

function especialidade(id: string) {
	if (Object.hasOwn(cfg.bolsas, id)) return 'atenuado';
	if (['195', '4390', '4391', 'tr'].includes(id)) return 'recente';
	return 'sazonal';
}

type Modelo =
	| 'referencia'
	| 'geral'
	| ReturnType<typeof especialidade>;
type Opcao = { modelo: Modelo; janela: number };
type Corte = {
	fim: number;
	observado: number[];
	previsoes: number[][];
	erros: number[][];
};
export const tolerancia = 0.04;
export function acertou(previsto: number, observado: number) {
	exigir(
		Number.isFinite(previsto) && Number.isFinite(observado),
		'Previsão ou observação inválida',
	);
	if (observado === 0) return previsto === 0;
	// Absorver apenas o ruído de ponto flutuante nas bordas inclusivas.
	return (
		Math.abs(previsto - observado) <=
		Math.abs(observado) * (tolerancia + 2 * Number.EPSILON)
	);
}

// Somente dados anteriores à origem. A escala da PNAD aqui é percentual.
function prever(
	{ modelo, janela }: Opcao,
	historico: number[],
	nivel: boolean,
) {
	const x = historico.slice(-janela);
	const centro = media(x);
	let mensal = centro;
	if (modelo === 'recente')
		mensal = x.reduce(
			(a, v) => a * decaimento + v * (1 - decaimento),
		);
	if (modelo === 'atenuado') {
		const total = centro ** 2 + variancia(x) / x.length;
		mensal = total ? centro * (centro ** 2 / total) : 0;
	}
	const [, , rho, sinal] =
		modelo === 'geral' ? estimar(x) : [0, 0, 0, 0];
	return prazos.map((prazo) => {
		let total = mensal * prazo;
		if (modelo === 'geral')
			total += (sinal * (1 - rho ** prazo)) / (1 - rho);
		if (modelo === 'sazonal') {
			let sazonal = 0;
			for (let k = 0; k < prazo; k++)
				sazonal += media(
					x.filter((_, i) => (x.length + k - i) % 12 === 0),
				);
			total = (total + sazonal) / 2;
		}
		return nivel ? total / prazo : Math.expm1(total);
	});
}

function decidir(opcoes: Opcao[], cortes: Corte[]) {
	const recentes = cortes.slice(-maxCortes);
	const resultados = opcoes.map((_, i) =>
		prazos.map((_, p) =>
			metricas(recentes.map((c) => c.erros[i][p])),
		),
	);
	const indices = opcoes.map((_, i) => i);
	const referencias = indices.filter(
		(i) => opcoes[i].modelo === 'referencia',
	);
	const divisores = prazos.map(
		(_, p) => media(referencias.map((i) => resultados[i][p][0])) || 1,
	);
	const escores = resultados.map((r) =>
		media(r.map((m, p) => m[0] / divisores[p])),
	);
	const melhor = (ids: number[]) =>
		ids.reduce((a, b) => (escores[b] < escores[a] ? b : a));
	const referencia = melhor(referencias);
	const aptos = indices.filter((i) => {
		const { modelo, janela } = opcoes[i];
		if (modelo === 'referencia') return i === referencia;
		const propria = referencias.find(
			(k) => opcoes[k].janela === janela,
		)!;
		return resultados[i].every(
			(m, p) =>
				superior(resultados[referencia][p], m) &&
				superior(resultados[propria][p], m),
		);
	});
	return {
		referencia,
		escolha: melhor(aptos),
		resultados,
		aptos,
		escores,
	};
}

export function selecionar(
	id: string,
	taxas: number[],
	competencia: string,
) {
	const nivel = mediaNivel(id);
	exigir(
		taxas.length >= 12 &&
			taxas.every((x) => x <= 1 && (nivel ? x >= 0 : x > -1)),
		'Série inválida',
	);
	const x = nivel ? taxas.map((v) => v * 100) : taxas.map(Math.log1p);
	const especialista = especialidade(id);
	const modelos: Modelo[] = ['referencia', 'geral', especialista];
	// Os limites de janela são fixos inclusive ao reproduzir uma origem antiga.
	const opcoes = modelos.flatMap((modelo) =>
		cfg.janelas.map((janela): Opcao => ({ modelo, janela })),
	);
	const cortes: Corte[] = [];
	const inicio = Math.max(
		minimo,
		x.length - 2 * horizonte - maxCortes - testes + 2,
	);
	for (let i = inicio; i + horizonte <= x.length; i++) {
		const passado = x.slice(0, i);
		const observado = prazos.map((p) =>
			nivel ?
				media(x.slice(i, i + p))
			:	Math.expm1(soma(x.slice(i, i + p))),
		);
		const previsoes = opcoes.map((o) => prever(o, passado, nivel));
		const erros = previsoes.map((linha) =>
			linha.map((v, p) => v - observado[p]),
		);
		cortes.push({ fim: i + horizonte, observado, previsoes, erros });
	}
	// Para decidir em i, até o último alvo de 12 meses precisa estar encerrado.
	const ensaios = cortes.slice(-testes).flatMap((c) => {
		const conhecidos = cortes.filter(
			(a) => a.fim <= c.fim - horizonte,
		);
		if (conhecidos.length < minCortes) return [];
		const { referencia, escolha } = decidir(opcoes, conhecidos);
		return [
			{
				i: c.fim - horizonte,
				base: c.erros[referencia],
				regra: c.erros[escolha],
				acertos: c.previsoes[escolha].map((v, p) =>
					acertou(v, c.observado[p]),
				),
			},
		];
	});
	const data = (i: number) =>
		dataMes(mes(competencia) - x.length + i);
	const teste =
		ensaios.length ?
			{
				inicio: data(ensaios[0].i),
				fim: data(ensaios.at(-1)!.i),
				cortes: ensaios.length,
				erros: prazos.map((prazo, p) => {
					const base = ensaios.map((c) => c.base[p]),
						regra = ensaios.map((c) => c.regra[p]);
					const diferencas = regra.map(
						(v, i) => Math.abs(v) - Math.abs(base[i]),
					);
					return {
						prazo,
						base: metricas(base),
						regra: metricas(regra),
						acertos: ensaios.filter((c) => c.acertos[p]).length,
						menor: diferencas.filter((d) => d < 0).length,
						igual: diferencas.filter((d) => d === 0).length,
						maior: diferencas.filter((d) => d > 0).length,
					};
				}),
			}
		:	null;
	const atual =
		cortes.length >= minCortes ? decidir(opcoes, cortes) : null;
	const escolha = opcoes[atual?.escolha ?? 0],
		referencia = opcoes[atual?.referencia ?? 0];
	const estimativas = prever(escolha, x, nivel),
		bases = prever(referencia, x, nivel);
	return {
		versao: 1,
		especialista,
		unidade: nivel ? '%' : 'fração',
		cortes: Math.min(maxCortes, cortes.length),
		escolha,
		referencia,
		estimativas: prazos.map((prazo, p) => ({
			prazo,
			valor: estimativas[p],
			base: bases[p],
		})),
		comparacao:
			atual ?
				opcoes.map((o, i) => ({
					...o,
					mae: atual.resultados[i].map((m) => m[0]),
					escore: atual.escores[i],
					apto: atual.aptos.includes(i),
				}))
			:	[],
		teste,
	};
}
