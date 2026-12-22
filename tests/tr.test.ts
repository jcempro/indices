import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trAnterior } from '../motor/tr.ts';
import { mes } from '../motor/calculo.ts';
test('TR anterior compõe 12 médias mensais, sem capitalizar cada aniversário', () => {
	const linhas = Array.from({ length: 12 }, (_, i) =>
		Array.from({ length: 28 }, (_, j) => ({
			data:
				String(j + 1).padStart(2, '0') +
				'/' +
				String(i + 1).padStart(2, '0') +
				'/2026',
			valor: '0.1234',
		})),
	).flat();
	assert.equal(trAnterior(linhas, mes('2026-12')), 1.45);
	assert.throws(() => trAnterior(linhas.slice(28), mes('2026-12')));
});
