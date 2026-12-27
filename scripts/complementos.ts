import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import coleta from '../config/coleta.json' with { type: 'json' };
import fontes from '../config/complementos.json' with { type: 'json' };
import { fechado, mes, exigir, dataMes } from '../motor/calculo.ts';
import { urlSGS } from '../motor/fontes.ts';
import { hash, type Serie } from '../motor/pacote.ts';
import {
	lerSGS,
	reconciliar,
	validarExtras,
	type Extras,
} from '../motor/complementos.ts';
import { json } from './http.ts';
const [saida] = process.argv.slice(2);
exigir(saida && !existsSync(saida), 'Destino novo obrigatório');
const arquivo = 'dados/complementos.json';
const anterior: Record<string, Serie> =
	existsSync(arquivo) ?
		validarExtras(
			JSON.parse(readFileSync(arquivo, 'utf8')),
			Date.now(),
			true,
		)
	:	{};
const t = Date.now(),
	fim = fechado(t);
const series: Record<string, Serie> = {};
async function obter(id: string, sgs: number) {
	const inicio =
		anterior[id] ?
			mes(anterior[id].m) - 1
		:	fim - coleta.sgs.mesesIniciais + 1;
	const linhas = [];
	for (let i = inicio; i <= fim; ) {
		const j = Math.min(
			i +
				(id === 'tr' ? coleta.sgs.blocoDiario : coleta.sgs.bloco) -
				1,
			fim,
		);
		const bloco = await json(urlSGS(sgs, i, j));
		exigir(Array.isArray(bloco), 'Formato SGS');
		linhas.push(...bloco);
		i = j + 1;
	}
	const amostra = lerSGS(id, linhas, t);
	if (id === 'ibc' && anterior[id] && amostra.m !== anterior[id].m)
		console.log('Conferindo revisão de nível IBC-Br');
	return anterior[id] ?
			reconciliar(id, anterior[id], amostra)
		:	amostra;
}
let ok = 0;
const ids = Object.keys(fontes) as (keyof typeof fontes)[];
for (let i = 0; i < ids.length; i += coleta.sgs.paralelas) {
	await Promise.all(
		ids.slice(i, i + coleta.sgs.paralelas).map(async (id) => {
			try {
				series[id] = await obter(id, fontes[id].sgs);
				ok++;
			} catch (e) {
				console.error(id, String(e));
				if (anterior[id]) series[id] = anterior[id];
			}
		}),
	);
}
exigir(ok > 0, 'Falha total');
const ordenado = Object.fromEntries(
	ids.map((id) => [id, series[id]]),
);
for (const [id, x] of Object.entries(ordenado))
	console.log(id, x?.m, x?.a.length, x?.a.at(-1));
const payload = { v: 1 as const, series: ordenado };
const dados: Extras = { ...payload, h: hash(payload) };
validarExtras(dados);
if (
	!existsSync(arquivo) ||
	JSON.parse(readFileSync(arquivo, 'utf8')).h !== dados.h
)
	writeFileSync(saida, JSON.stringify(dados), { flag: 'wx' });
console.log(dataMes(fim), dados.h);
