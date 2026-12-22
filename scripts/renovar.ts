import { bolsas } from './bolsas.ts';
import { readFileSync, writeFileSync } from 'node:fs';
import { json } from './http.ts';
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
import { exigir, fechado, mes } from '../motor/calculo.ts';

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
