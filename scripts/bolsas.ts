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
		const corte = dataMes(Math.min(ano * 12 + 11, fim)).replace(
			'-',
			'',
		);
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
			[
				'-I',
				'-B',
				'scripts/cvm.py',
				corte,
				...(controle ? [JSON.stringify(controle)] : []),
			],
			{
				input: zip,
				timeout: coleta.cvm.prazoExtracaoMs,
				windowsHide: true,
			},
		);
		exigir(p.status === 0, 'Falha CVM ' + p.stderr);
		const amostras: Record<string, number[]> = JSON.parse(
			p.stdout.toString(),
		);
		for (const [id, valores] of Object.entries(amostras)) {
			const a = (mapa[id] ??= new Map());
			valores.forEach((v, m) => a.set(ano * 12 + m, v));
		}
	}
	return mapa;
}
