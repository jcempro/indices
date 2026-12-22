import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';
import cfg from '../config/indicadores.json' with { type: 'json' };
import {
	validarEntrega,
	gerar,
	preservar,
	todas,
	type Base,
} from '../motor/pacote.ts';
import {
	cruzar,
	dataBCB,
	estender,
	normalizar,
	type Amostra,
} from '../motor/fontes.ts';
import { dataMes, exigir, fechado, mes } from '../motor/calculo.ts';

async function baixar(url: string, zip = false) {
	const max = zip ? 8388608 : 131072;
	for (let tentativa = 0; ; tentativa++) {
		let pausa = 1000 * 2 ** tentativa;
		try {
			const r = await fetch(url, {
				redirect: 'error',
				credentials: 'omit',
				signal: AbortSignal.timeout(zip ? 30000 : 10000),
			});
			if (!r.ok) {
				const valor = r.headers.get('retry-after');
				if (valor)
					pausa = Math.max(
						pausa,
						Number.isFinite(+valor) ?
							+valor * 1000
						:	Date.parse(valor) - Date.now(),
					);
				if (r.status !== 429 && r.status < 500) tentativa = 2;
				throw Error('HTTP ' + r.status);
			}
			exigir(
				r.body &&
					Number(r.headers.get('content-length')) <= max &&
					(zip ? /zip|octet-stream/ : /json/).test(
						r.headers.get('content-type') ?? '',
					),
				'Resposta incompatível',
			);
			const blocos = [];
			let tamanho = 0;
			for await (const parte of r.body as unknown as AsyncIterable<Uint8Array>) {
				tamanho += parte.length;
				exigir(tamanho <= max, 'Limite de bytes');
				blocos.push(parte);
			}
			const dados = Buffer.concat(blocos);
			console.log(
				url,
				createHash('sha256').update(dados).digest('hex'),
			);
			return dados;
		} catch (erro) {
			if (tentativa >= 2 || !Number.isFinite(pausa) || pausa > 30000)
				throw erro;
			await esperar(pausa);
		}
	}
}
const json = async (url: string) =>
	JSON.parse(
		new TextDecoder('utf8', { fatal: true }).decode(
			await baixar(url),
		),
	);
async function bolsas(inicio: number, fim: number) {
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
			'https://dados.cvm.gov.br/dados/FI/DOC/LAMINA/DADOS/lamina_fi_' +
				corte +
				'.zip',
			true,
		);
		const p = spawnSync(
			process.platform === 'win32' ? 'python' : 'python3',
			['-I', '-B', 'scripts/cvm.py', corte],
			{ input: zip, timeout: 15000, windowsHide: true },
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
const [entrada, saida, piso] = process.argv.slice(2);
const agora = Date.now(),
	fim = fechado(agora);
const anterior = validarEntrega(readFileSync(entrada), false).pacote;
const base: Base = structuredClone(anterior);
const ids = Object.keys(base.b ?? {});
const cvm =
	ids.length ?
		bolsas(Math.min(...ids.map((id) => mes(base.b![id].m) - 1)), fim)
	:	null;
let ok = 0;
await Promise.all(
	Object.entries(todas(base)).map(async ([id, x]) => {
		try {
			let corte = fim,
				amostra: Amostra;
			if (Object.hasOwn(cfg.sgs, id)) {
				const url =
					cfg.provedores.sgs +
					id +
					'/dados?formato=json&dataInicial=' +
					dataBCB(mes(x.m) - 1) +
					'&dataFinal=' +
					dataBCB(fim);
				amostra = normalizar(id, await json(url));
				if (id === '433') {
					const [ibge] = await json(cfg.provedores.ibge);
					const [br] = ibge.resultados[0].series;
					exigir(
						ibge.id === '2266' &&
							br.localidade.id === '1' &&
							br.localidade.nivel.id === 'N1',
						'IBGE incompatível',
					);
					cruzar(amostra, br.serie);
					if (!amostra.has(fim)) corte--;
				}
			} else {
				amostra = (await cvm)![id];
				exigir(amostra, 'Sem referência compatível');
			}
			Object.assign(x, estender(x, amostra, corte, agora));
			ok++;
			console.log(id, x.m, 'conferido');
		} catch (erro) {
			console.error(id, 'preservado', String(erro));
		}
	}),
);
exigir(ok > 0, 'Falha total');
const { pacote } = gerar(base, agora);
preservar(anterior, pacote);
if (piso)
	preservar(validarEntrega(readFileSync(piso), false).pacote, pacote);
const bytes = JSON.stringify(pacote);
validarEntrega(Buffer.from(bytes));
if (anterior.h === pacote.h) console.log('Sem mudanças');
else writeFileSync(saida, bytes, { flag: 'wx' });
