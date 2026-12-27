import { readFileSync } from 'node:fs';
import { mes, dataMes, exigir } from '../motor/calculo.ts';
import { validarEntrega } from '../motor/pacote.ts';
import {
	normalizar,
	urlSGS,
	cruzar,
	type Amostra,
} from '../motor/fontes.ts';
import { json } from './http.ts';
import { bolsas, pesquisarIFIX } from './bolsas.ts';
import cfg from '../config/indicadores.json' with { type: 'json' };
import coleta from '../config/coleta.json' with { type: 'json' };
const { pacote } = validarEntrega(
	readFileSync('dados/indicadores.json'),
	false,
);
if (process.argv[2] === '--ifix') {
	const resultado = await pesquisarIFIX(mes(pacote.d['433'].m));
	console.log('Triagem IFIX na CVM', JSON.stringify(resultado));
} else await auditar();

async function auditar() {
	for (const [id, x] of Object.entries(pacote.d)) {
		try {
			const amostra: Amostra = new Map(),
				fim = mes(x.m),
				inicio = fim + 1 - x.a.length;
			for (let i = inicio; i <= fim; ) {
				const bloco =
					id === '195' ? coleta.sgs.blocoDiario : coleta.sgs.bloco;
				const ultimo = Math.min(i + bloco - 1, fim);
				const url = urlSGS(id, i, ultimo);
				for (const [k, v] of normalizar(id, await json(url)))
					amostra.set(k, v);
				i = ultimo + 1;
			}
			const revisoes = x.a.flatMap((v, i) =>
				amostra.get(inicio + i) === v ? [] : [dataMes(inicio + i)],
			);
			console.log(
				'SGS',
				id,
				amostra.size,
				'revisões',
				revisoes.length,
				revisoes.slice(0, 4),
			);
			exigir(
				!revisoes.length && amostra.size === x.a.length,
				'Revisão ou ausência',
			);
			if (id === '433') {
				const [ibge] = await json(cfg.provedores.ibge);
				const [br] = ibge.resultados[0].series;
				exigir(
					ibge.id === '2266' &&
						br.localidade.id === '1' &&
						br.localidade.nivel.id === 'N1',
					'IBGE inválido',
				);
				cruzar(amostra, br.serie);
				console.log('IBGE nacional conferido', amostra.size);
			}
		} catch (e) {
			console.error('Pendente', id, String(e));
			process.exitCode = 1;
		}
	}
	const series = Object.entries(pacote.b ?? {});
	const primeiro = Math.min(
			...series.map(([, x]) => mes(x.m) - x.a.length + 1),
		),
		fim = Math.max(...series.map(([, x]) => mes(x.m)));
	const amostras: Record<string, Amostra> = {};
	for (let i = primeiro; i <= fim; ) {
		const ultimo = Math.min(Math.floor(i / 12) * 12 + 11, fim);
		try {
			const dados = await bolsas(i, ultimo);
			// Até 2021, confrontar anos completos da base histórica com as declarações originais.
			if (ultimo <= mes('2021-12') && ultimo - i === 11) {
				const divergentes: Record<string, number[]> = {};
				for (const [id, x] of series) {
					const inicio = i - (mes(x.m) - x.a.length + 1);
					const ano = x.a.slice(inicio, inicio + 12);
					if (ano.some((v, k) => dados[id]?.get(i + k) !== v))
						divergentes[id] = ano;
				}
				if (Object.keys(divergentes).length) {
					const prova = await bolsas(i, ultimo, divergentes);
					for (const [id, valores] of Object.entries(prova)) {
						exigir(
							dados[id]?.get(mes('2021-12')) === undefined ||
								dados[id]?.get(mes('2021-12')) ===
									valores.get(mes('2021-12')),
							'Divergência na interseção',
						);
						console.log(
							'Declaração integral e acumulado anual',
							dataMes(ultimo),
							id,
						);
						dados[id] = valores;
					}
				}
			}
			for (const [id, valores] of Object.entries(dados)) {
				const mapa = (amostras[id] ??= new Map());
				for (const [k, v] of valores) mapa.set(k, v);
			}
		} catch (e) {
			console.error(
				'CVM pendente',
				dataMes(ultimo),
				String(e).slice(0, 120),
			);
			process.exitCode = 1;
		}
		i = ultimo + 1;
	}
	for (const [id, x] of series) {
		const inicio = mes(x.m) - x.a.length + 1;
		const faltas = x.a.flatMap((v, i) =>
			amostras[id]?.get(inicio + i) === v ?
				[]
			:	[dataMes(inicio + i)],
		);
		console.log(
			'CVM',
			id,
			x.a.length - faltas.length,
			'de',
			x.a.length,
			'divergentes ou ausentes',
			faltas.length,
			faltas.map((m) => [
				m,
				x.a[mes(m) - inicio],
				amostras[id]?.get(mes(m)),
			]),
		);
		if (faltas.length) process.exitCode = 1;
	}
	console.log('IFIX na CVM', amostras.ifix?.size ?? 0);
}
