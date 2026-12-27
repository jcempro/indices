import { spawnSync } from 'node:child_process';
import coleta from '../config/coleta.json' with { type: 'json' };
import { dataMes, exigir } from '../motor/calculo.ts';
import { baixar } from './http.ts';
import type { Amostra } from '../motor/fontes.ts';
export async function bolsas(
	inicio: number,
	fim: number,
	controle?: Record<string, number[]>,
) {
	const mapa: Record<string, Amostra> = {};
	for (
		let ano = Math.floor(inicio / 12);
		ano <= Math.floor(fim / 12);
		ano++
	) {
		const amostras: Record<string, number[]> = await lamina(
			Math.min(ano * 12 + 11, fim),
			controle ? [JSON.stringify(controle)] : [],
		);
		for (const [id, valores] of Object.entries(amostras)) {
			const a = (mapa[id] ??= new Map());
			valores.forEach((v, m) => a.set(ano * 12 + m, v));
		}
	}
	return mapa;
}

async function lamina(mes: number, args: string[]) {
	const ano = Math.floor(mes / 12);
	const corte = dataMes(mes).replace('-', '');
	const zip = await baixar(
		coleta.cvm.base +
			(ano < coleta.cvm.inicioDiretorioAtual ? 'HIST/' : '') +
			'lamina_fi_' +
			corte +
			'.zip',
		true,
	);
	const p = spawnSync(
		process.platform === 'win32' ? 'python' : 'python3',
		['-I', '-B', 'scripts/cvm.py', corte, ...args],
		{
			input: zip,
			timeout: coleta.cvm.prazoExtracaoMs,
			windowsHide: true,
		},
	);
	exigir(p.status === 0, 'Falha CVM ' + p.stderr);

	return JSON.parse(p.stdout.toString());
}

export async function pesquisarIFIX(fim: number) {
	let registros = 0,
		exatos = 0,
		candidatos = 0;
	const inicio = fim - 119;
	for (let n = inicio; n <= fim; n++) {
		const x = await lamina(n, ['--ifix']);
		exigir(
			[x.registros, x.exatos, x.candidatos].every(
				(v) => Number.isSafeInteger(v) && v >= 0,
			) &&
				x.registros > 0 &&
				x.exatos + x.candidatos <= x.registros,
			'Contagem inválida em ' + dataMes(n),
		);
		registros += x.registros;
		exatos += x.exatos;
		candidatos += x.candidatos;
		if (x.exatos || x.candidatos)
			console.log('Revisar referência', dataMes(n), x);
	}
	return {
		inicio: dataMes(inicio),
		fim: dataMes(fim),
		registros,
		exatos,
		candidatos,
	};
}
