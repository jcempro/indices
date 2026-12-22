import { readFileSync, writeFileSync } from 'node:fs';
import { validarEntrega, todas } from '../motor/pacote.ts';
import { comparar } from '../motor/estudos.ts';
import parametros from '../config/estudos.json' with { type: 'json' };
const { pacote } = validarEntrega(
	readFileSync('dados/indicadores.json'),
	false,
);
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
