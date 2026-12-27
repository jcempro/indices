import { readFileSync, writeFileSync } from 'node:fs';
import { validarEntrega, todas } from '../motor/pacote.ts';
import { validarExtras } from '../motor/complementos.ts';
import {
	preparar,
	simularPainel,
	estrategias,
} from '../motor/cruzamento.ts';
import parametros from '../config/cruzamento.json' with { type: 'json' };
const { pacote } = validarEntrega(
	readFileSync('dados/indicadores.json'),
	false,
);
const extra = JSON.parse(
	readFileSync('dados/complementos.json', 'utf8'),
);
const base = preparar({
	...todas(pacote),
	...validarExtras(extra, Date.now(), true),
});
const dados = Object.fromEntries(
	Object.keys(base).map((id) => [id, simularPainel(base, id)]),
);
const pilotos = Object.fromEntries(
	Object.entries(dados)
		.map(([id, x]) => [id, x.piloto])
		.filter(([, p]) => Object.values(p).some(Boolean)),
);
console.log(pilotos);
for (const g of ['mensal', 'recente', 'anual'] as const) {
	const r = Object.values(dados).map((d) => d.resultados[g]);
	console.log(g);
	console.table(
		estrategias.map((k) => ({
			metodo: k,
			acertos: r.reduce((s, m) => s + m[k].acertos, 0),
			melhorQueProducao: r.filter((m) => m[k].mae < m.producao.mae)
				.length,
			melhorQueIndividual: r.filter(
				(m) => m[k].mae < m.individual.mae,
			).length,
		})),
	);
}
writeFileSync(
	process.argv[2],
	JSON.stringify({
		controles: [pacote.h, extra.h],
		parametros,
		pilotos,
		dados,
	}),
	{ flag: 'wx' },
);
