import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarClientes } from '../motor/legado.ts';
import { leitorLegado, validarTR } from '../site/consulta-legada.ts';
import { build } from 'esbuild';

const updated = '2026-01-01T10:00:00Z';
const publicado = {
	indices: { tr: { current: 0, updated } },
	updated,
};

test('Preservar o conjunto de exportações do módulo TypeScript sem executá-lo', async () => {
	const resultado = await build({
		entryPoints: ['src/run.ts'],
		bundle: true,
		write: false,
		packages: 'external',
		external: ['./engine/*'],
		format: 'esm',
		metafile: true,
	});
	const modulo = Object.values(resultado.metafile.outputs)[0];
	for (const nome of [
		'EconomicIndicesClient',
		'ECONIDX',
		'clearStorage',
		'deveAtualizar',
		'deveriaAtualizar',
		'loadFromStorage',
		'saveToStorage',
	])
		assert.ok(modulo.exports.includes(nome), nome);
});
test('Rejeitar substituição não conferida do cliente', () => {
	assert.throws(
		() => validarClientes(() => Buffer.from('CDI')),
		/Cliente legado alterado/,
	);
});
test('Cliente com cache mantém prioridade inclusive com zero', async () => {
	const ler = leitorLegado(
		async () => publicado.indices,
		async () => {
			throw Error('Consulta desnecessária');
		},
	);
	assert.equal((await ler()).origem, 'Cliente anterior');
});
test('Worker travado recorre a arquivo datado sem acumular chamadas', async () => {
	let chamadas = 0;
	const ler = leitorLegado(
		() => {
			chamadas++;
			return new Promise(() => {});
		},
		async () => publicado,
		5,
	);
	assert.deepEqual((await ler()).dados, publicado);
	assert.equal((await ler()).origem, 'Arquivo publicado');
	assert.equal(chamadas, 1);
});
test('Falha do cliente sem arquivo válido não gera zero', async () => {
	const invalido = { ...publicado, updated: '2099-01-01T00:00:00Z' };
	assert.throws(
		() => validarTR(invalido, Date.parse(updated)),
		/inválida/,
	);
	const ler = leitorLegado(
		async () => null,
		async () => ({ ...publicado, indices: {} }),
	);
	await assert.rejects(ler(), /inválida/);
});
