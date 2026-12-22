import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prever, comparar, alinhar } from '../motor/estudos.ts';
const base = {
	m: '2026-11',
	a: Array.from({ length: 120 }, (_, i) => (i % 7) * 20),
	t: 1,
};
test('Cortes anteriores não acessam observações futuras', () => {
	const alterada = structuredClone(base);
	alterada.a[90] = 450;
	const a = comparar(base, base, '4390'),
		b = comparar(base, alterada, '4390');
	assert.deepEqual(a[0].cortes.slice(0, 2), b[0].cortes.slice(0, 2));
	assert.notDeepEqual(a[0].cortes[2], b[0].cortes[2]);
	assert.equal(a[0].cortes.length, 5);
	assert.equal(a[0].cortes[0].juros, 0);
	assert.equal(a[0].cortes[0].erros.regime.juros, 0);
});
test('Juros reais usam interseção e retorno nominal recomposto uma única vez', () => {
	const x = alinhar(base, { ...base, m: '2026-10' }, '4390');
	assert.equal(x.real.length, 119);
	assert.ok(
		x.nominal.every(
			(n, i) =>
				Math.abs(n + 1 - (1 + x.real[i]) * (1 + x.ipca[i])) < 1e-12,
		),
	);
	assert.throws(() =>
		alinhar(base, { ...base, m: '2000-01' }, '4390'),
	);
});
test('Sem persistência o controle é constante. Sinal limitado e reversão gradual', () => {
	const p = prever(Array(60).fill(0.01), 24);
	assert.equal(p.sinal, 0);
	assert.equal(p.regime, p.constante);
	const anos = [0.01, 0.02, 0.03, 0.04, 0.05].flatMap((v) =>
		Array(12).fill(v),
	);
	const a = prever(anos, 12),
		b = prever(anos, 24);
	const delta = (x: typeof a) =>
		Math.log1p(x.regime) - Math.log1p(x.constante);
	assert.ok(
		a.sinal > 0 &&
			a.sinal <= 0.0025 &&
			delta(b) <= 0.02000001 &&
			delta(b) < 2 * delta(a),
	);
	assert.throws(() => prever(anos.slice(1), 12));
});
