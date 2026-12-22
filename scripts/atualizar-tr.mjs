import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { validarTR } from '../site/consulta-legada.ts';
import { fechado, exigir } from '../motor/calculo.ts';
import { dataBCB } from '../motor/fontes.ts';
import { json } from './http.ts';
import config from '../config/indicadores.json' with { type: 'json' };
import fontes from '../config/complementos.json' with { type: 'json' };
import { trAnterior } from '../motor/tr.ts';
const anterior = validarTR(
	JSON.parse(
		execFileSync('git', ['show', 'origin/main:dist/indices.json']),
	),
);
const agora = Date.now(),
	fim = fechado(agora) + 1;
const dia = new Intl.DateTimeFormat('pt-BR', {
	timeZone: 'America/Sao_Paulo',
}).format(agora);
try {
	const url =
		config.provedores.sgs +
		fontes.tr.sgs +
		'/dados?formato=json&dataInicial=' +
		dataBCB(fim - 11) +
		'&dataFinal=' +
		dia;
	const linhas = await json(url);
	const current = trAnterior(linhas, fim);
	exigir(
		Date.parse(anterior.updated) < agora,
		'Data de controle futura',
	);
	if (
		current !== anterior.indices.tr.current ||
		anterior.updated.slice(0, 10) !==
			new Date(agora).toISOString().slice(0, 10)
	) {
		const updated = new Date(agora).toISOString();
		const nova = validarTR({
			indices: { ...anterior.indices, tr: { current, updated } },
			updated,
		});
		writeFileSync('__tmp__tr-conferida.json', JSON.stringify(nova), {
			flag: 'wx',
		});
		console.log('TR anterior', url, current, updated);
	}
} catch (e) {
	console.warn(
		'Preservada TR publicada em',
		anterior.updated,
		e.message.slice(0, 120),
	);
}
