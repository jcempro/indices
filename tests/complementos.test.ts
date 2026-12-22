import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
	lerSGS,
	reconciliar,
	validarExtras,
} from '../motor/complementos.ts';
import { modelos } from '../motor/modelos.ts';
import { escala, media } from '../motor/calculo.ts';

test('Matrizes cobrem as séries homologadas com calendários próprios', () => {
	const extras = validarExtras(
		JSON.parse(readFileSync('dados/complementos.json', 'utf8')),
		Date.now(),
		true,
	);
	const base = JSON.parse(
		readFileSync('dados/indicadores.json', 'utf8'),
	);
	const { mensal, anual } = modelos(base, base.d['433'].m, extras);
	for (const [id, x] of Object.entries({
		...base.d,
		...base.b,
		...extras,
	}) as [string, { m: string }][]) {
		const m = mensal.indicadores[id],
			a = anual.indicadores[id];
		assert.equal(m.serie.length, 120);
		assert.equal(a.serie.length, 10);
		assert.equal((m.datas ?? mensal.datas).at(-1), x.m);
		assert.equal((a.datas ?? anual.datas).at(-1), x.m);
		assert.equal(a.estatisticas[5].length, 6);
		assert.equal(m.estatisticas[120].length, 6);
	}
	const ibc = extras.ibc.a;
	assert.equal(
		anual.indicadores.ibc.serie.at(-1),
		Math.round((ibc.at(-1)! / ibc.at(-13)! - 1) * 1e12),
	);
	assert.equal(
		anual.indicadores.pnad.serie.at(-1),
		Math.round(
			(media(extras.pnad.a.slice(-12)) / escala('pnad')) * 1e12,
		),
	);
});
test('TR exclui períodos curtos. Bloquear lacuna, revisão e recuo', () => {
	const t = Date.parse('2026-12-10');
	const s = lerSGS(
		'tr',
		[
			{ data: '01/10/2026', valor: '0.1256', dataFim: '01/11/2026' },
			{ data: '01/11/2026', valor: '0', dataFim: '29/11/2026' },
			{ data: '01/11/2026', valor: '0.00', dataFim: '01/12/2026' },
		],
		t,
	);
	assert.deepEqual(s.a, [1256, 0]);
	assert.equal(reconciliar('tr', s, s), s);
	assert.throws(() => reconciliar('tr', s, { ...s, a: [1256, 1] }));
	assert.throws(() => reconciliar('tr', s, { ...s, m: '2026-10' }));
	assert.throws(() =>
		lerSGS(
			'inpc',
			[
				{ data: '01/09/2026', valor: '1' },
				{ data: '01/11/2026', valor: '2' },
			],
			t,
		),
	);
});
