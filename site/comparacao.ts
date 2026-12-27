import { escala, exigir, mes } from '../motor/calculo.ts';
import type { Serie } from '../motor/pacote.ts';
import cfg from '../config/indicadores.json' with { type: 'json' };

export const grupos = [
	{
		nome: 'Inflação',
		ids: ['433', 'ipca15', 'inpc', 'fipe', 'igpm', 'igpdi', 'inccm'],
		nota: 'As cestas, regiões e datas de coleta variam. Os IGP incluem preços ao produtor e o INCC-M mede custos da construção.',
	},
	{
		nome: 'Juros e poupança',
		ids: ['4390', '4391', '195', 'tr'],
		nota: 'Selic e CDI podem se sobrepor. A TR é uma taxa de referência. Poupança e TR usam períodos de primeiro a primeiro.',
	},
	{
		nome: 'Bolsas em reais',
		ids: Object.keys(cfg.bolsas),
		nota: 'As carteiras têm composições diferentes. O S&P 500 BRL já inclui o efeito do câmbio.',
	},
];

export function alinhar(ids: string[], dados: Record<string, Serie>) {
	const disponiveis = ids.filter((id) => dados[id]);
	if (disponiveis.length < 2) return null;
	const fim = Math.min(...disponiveis.map((id) => mes(dados[id].m)));
	const series = disponiveis.map((id) => {
		const { a, m } = dados[id];
		return { id, a, limite: a.length - (mes(m) - fim) };
	});
	const meses = Math.min(...series.map((s) => s.limite));
	return meses >= 12 ? { fim, meses, series } : null;
}

export function comparar(
	grupo: NonNullable<ReturnType<typeof alinhar>>,
	n: number,
) {
	exigir(
		cfg.janelas.includes(n) && n <= grupo.meses,
		'Período sem cobertura comum',
	);
	return grupo.series.map(({ id, a, limite }) => {
		let fator = 1;
		const valores = a.slice(limite - n, limite).map((v) => {
			fator *= 1 + v / escala(id);
			return fator - 1;
		});
		return { id, curva: [0, ...valores] };
	});
}
