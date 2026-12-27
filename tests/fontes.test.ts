import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mes } from '../motor/calculo.ts';
import {
	cruzar,
	estender,
	normalizar,
	urlSGS,
} from '../motor/fontes.ts';
import { baixar } from '../scripts/http.ts';
import coleta from '../config/coleta.json' with { type: 'json' };
import cfg from '../config/indicadores.json' with { type: 'json' };
import { agregar, modelos } from '../motor/modelos.ts';

test('Configuração de coleta reproduz consultas datadas e os códigos da CVM', async () => {
	assert.deepEqual(
		Object.values(coleta.cvm.rotulos).sort(),
		Object.keys(cfg.bolsas).sort(),
	);
	for (const n of Object.values(coleta.sgs))
		assert(Number.isSafeInteger(n) && n > 0);
	const fim = mes('2026-01');
	assert.equal(
		urlSGS(433, fim - 1, fim),
		'https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados?formato=json&dataInicial=01/12/2025&dataFinal=01/01/2026',
	);
	assert.throws(() => urlSGS('433?', fim, fim));
	assert.throws(() => urlSGS(433, fim, fim - 1));
	await assert.rejects(baixar('http://localhost/'), /HTTPS/);
});

test('Aniversário, precisão e lacunas', () => {
	const linha = {
		data: '01/11/2026',
		dataFim: '01/12/2026',
		valor: '0.6202',
	};
	assert.equal(normalizar('195', [linha]).get(mes('2026-11')), 6202);
	assert.throws(() =>
		normalizar('195', [{ ...linha, dataFim: '02/12/2026' }]),
	);
	assert.throws(() => normalizar('433', [linha]));
	assert.throws(() => normalizar('195', [linha, linha]));
	const ipca = normalizar('433', [
		{ data: '01/11/2026', valor: '0.36' },
	]);
	cruzar(ipca, { '202610': '7706.59', '202611': '7734.33' });
	assert.throws(() =>
		cruzar(ipca, { '202610': '7706.59', '202611': '7754.33' }),
	);
});
test('Falha isolada mantém evidência. Renovação exige dupla sobreposição', () => {
	const base = { a: [-1, 0, 12], m: '2026-11', t: 100 },
		fim = mes(base.m);
	const mapa = new Map([
		[fim - 1, 0],
		[fim, 11],
		[fim + 1, 15],
	]);
	assert.throws(() => estender(base, mapa, fim + 1, 200));
	assert.deepEqual(base, { a: [-1, 0, 12], m: '2026-11', t: 100 });
	mapa.set(fim, 12);
	assert.deepEqual(
		estender(base, mapa, fim + 1, 200).a,
		[-1, 0, 12, 15],
	);
	assert.throws(() => estender(base, mapa, fim + 2, 200));
	mapa.delete(fim - 1);
	assert.throws(() => estender(base, mapa, fim + 1, 200));
});
test('Distinção entre nível, retorno e taxa. Janelas anuais recalculadas', () => {
	assert.equal(agregar('pnad', Array(12).fill(0.125)), 0.125);
	assert.equal(agregar('ibc', [100, ...Array(12).fill(125)]), 0.25);
	assert.ok(
		Math.abs(
			agregar('433', Array(12).fill(0.01)) - (1.01 ** 12 - 1),
		) < 1e-12,
	);
	const { mensal, anual } = modelos(
		{
			d: { 433: { m: '2026-11', a: Array(120).fill(100), t: 1 } },
			p: null,
			r: null,
		},
		'2026-11',
	);
	assert.equal(Object.keys(mensal.indicadores).length, 17);
	assert.equal(anual.datas[0], '2017-11');
	assert.equal(anual.indicadores.ifix.serie, null);
	assert.equal(
		anual.indicadores[433].estatisticas[10][0],
		0.126825030132,
	);
});
