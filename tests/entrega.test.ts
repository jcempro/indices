import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
	conferir,
	validarPiso,
	gerar,
	todas,
} from '../motor/pacote.ts';
import { modelos } from '../motor/modelos.ts';

test('Piso independente da versão anterior e de assinaturas recalculadas', () => {
	const { pacote } = conferir(
		readFileSync('dados/indicadores.json'),
		Date.now(),
		false,
	);
	validarPiso(pacote);
	assert.equal(Object.keys(todas(pacote)).length >= 7, true);
	const { mensal, anual } = modelos(pacote, pacote.d['433'].m);
	assert.equal(mensal.datas.length, 120);
	assert.equal(anual.datas.length, 10);
	const x = pacote.d['433'];
	x.a[0]++;
	const revisado = gerar(pacote, Date.now(), false);
	assert.throws(() => validarPiso(revisado.pacote), /Piso histórico/);
});
test('Reversão local da base preservada após corrupção do candidato', () => {
	const arquivo = readFileSync('dados/indicadores.json');
	const copia = Buffer.from(arquivo);
	copia[20] ^= 1;
	assert.throws(() => conferir(copia, Date.now(), false));
	validarPiso(conferir(arquivo, Date.now(), false).pacote);
});
