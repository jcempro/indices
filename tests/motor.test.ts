import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	compor,
	fator,
	media,
	resumo,
	fechado,
	mes,
} from '../motor/calculo.ts';
import { superior, treinar } from '../motor/aprender.ts';
import {
	conferir,
	gerar,
	hash,
	preservar,
	type Base,
} from '../motor/pacote.ts';

const data = Date.parse('2026-12-11T20:00:00Z');
const serie = () => ({
	t: data,
	m: '2026-11',
	a: Array.from({ length: 120 }, (_, i) => (i % 7) - 1),
});
const base = (): Base => ({
	d: Object.fromEntries(
		['195', '433', '4390', '4391'].map((id) => [id, serie()]),
	),
	b: { ibov: serie() },
	p: null,
	r: null,
});
test('Composição, média e janela', () => {
	assert.equal(media([0, 0.21]), 0.105);
	assert.ok(Math.abs(fator([0, 0.21]) ** 0.5 - 1.1) < 1e-12);
	assert.equal(resumo(Array(12).fill(0))[5], null);
	assert.throws(() => resumo([0]));
	assert.throws(() => compor([0], [0, 0]));
	assert.equal(
		fechado(Date.parse('2026-12-01T02:59Z')),
		mes('2026-10'),
	);
});
test('Sinal neutro e veto de viés', () => {
	assert.deepEqual(
		treinar(Array(120).fill(0), 120).perfil,
		[0, 0, 0, 0],
	);
	assert.equal(treinar(Array(12).fill(0.1), 12).aprovado, false);
	assert.equal(
		superior(
			[0.04, 36, 0.04, 0.04, 0.01, 0.06],
			[0.02, 36, 0.02, 0.02, 0.01, 0.03],
		),
		false,
	);
	assert.throws(() => treinar(Array(12).fill(NaN), 12));
});
test('Integridade semântica e expiração estrita', () => {
	const { pacote } = gerar(base(), data);
	const bytes = Buffer.from(JSON.stringify(pacote));
	assert.equal(conferir(bytes, data + 2591999999).pacote.h, pacote.h);
	assert.throws(() => conferir(bytes, data + 2592000000), /vencida/);
	assert.throws(() => conferir(bytes, data - 1), /inválida/);
	assert.throws(() => conferir(Buffer.alloc(32769)), /excessivo/);
	const { h, ...dados } = pacote;
	dados.o['433'][36][3] = 1;
	assert.throws(
		() =>
			conferir(
				Buffer.from(JSON.stringify({ ...dados, h: hash(dados) })),
				data,
			),
		/divergentes/,
	);
});
test('Regressão gradual, retirada e histórico conflitante', () => {
	const a = base(),
		b = base();
	b.d['433'].a[0]++;
	assert.throws(() => preservar(a, b), /Regressão/);
	b.d['433'] = serie();
	b.d['433'].m = '2026-12';
	assert.throws(() => preservar(a, b));
	b.d['433'].a.push(0);
	preservar(a, b);
	delete b.b;
	assert.throws(() => preservar(a, b));
});
