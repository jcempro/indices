import { readFileSync, writeFileSync } from 'node:fs';
import { validarEntrega, todas } from '../motor/pacote.ts';
import { comparar } from '../motor/estudos.ts';
import parametros from '../config/estudos.json' with { type: 'json' };
import { validarExtras } from '../motor/complementos.ts';
import { medir, simular, sintetizar } from '../motor/previsao.ts';
import config from '../config/previsao.json' with { type: 'json' };
const { pacote } = validarEntrega(
	readFileSync('dados/indicadores.json'),
	false,
);
if (process.argv[2] === '--previsao') {
	const extras = JSON.parse(
		readFileSync('dados/complementos.json', 'utf8'),
	);
	const series = {
		...todas(pacote),
		...validarExtras(extras, Date.now(), true),
	};
	const origens = Object.entries(series).map(([id, x]) => ({
		id,
		...simular(id, x),
	}));
	const avaliacoes = Object.fromEntries(
		(['mensal', 'anual', 'recente'] as const).map((grupo) => {
			const dados = Object.fromEntries(
				origens.map((o) => [o.id, medir(o.id, o[grupo])]),
			);
			const resumo = sintetizar(dados);
			console.log(grupo);
			console.table(resumo);
			return [grupo, { dados, resumo }];
		}),
	);
	const fases = Array.from({ length: 12 }, (_, k) =>
		sintetizar(
			Object.fromEntries(
				origens.map((o) => [
					o.id,
					medir(o.id, [o.anual[k], o.anual[k + 12]]),
				]),
			),
		),
	);
	if (process.argv[3])
		writeFileSync(
			process.argv[3],
			JSON.stringify({
				config,
				controles: [pacote.h, extras.h],
				avaliacoes,
				fases,
				origens,
			}),
			{ flag: 'wx' },
		);
} else {
	const estudos = Object.entries(todas(pacote))
		.filter(([id]) => id !== '433')
		.flatMap(([id, retornos]) =>
			comparar(pacote.d['433'], retornos, id),
		);
	const saida = { parametros, controle: pacote.h, estudos };
	if (process.argv[2])
		writeFileSync(process.argv[2], JSON.stringify(saida), {
			flag: 'wx',
		});
	for (const x of estudos)
		console.log(
			x.id,
			x.prazo,
			x.cortes.length,
			...Object.values(x.medidas ?? {}).map((m) =>
				m.retorno.perda.toFixed(6),
			),
		);
}
