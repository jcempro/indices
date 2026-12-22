import { runInNewContext } from 'node:vm';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const codigo = readFileSync(
	resolve(process.argv[2], 'dist/run.js'),
	'utf8',
);
const fonte = JSON.parse(
	readFileSync(resolve(process.argv[2], 'dist/indices.json'), 'utf8'),
);
let falha = false,
	workers = 0,
	finalizados = 0,
	diretas = 0;
const cache = new Map();
const localStorage = {
	getItem: (k) => cache.get(k),
	setItem: (k, v) => cache.set(k, v),
	removeItem: (k) => cache.delete(k),
};
const consulta = async (url) => {
	assert.equal(url, 'https://exemplo.test/dist/indices.json');
	return falha ?
			new Response(null, { status: 503 })
		:	Response.json(fonte);
};
const window = { localStorage };
class Worker {
	constructor(url) {
		this.codigo = fetch(url).then((r) => r.text());
		workers++;
	}
	async postMessage(data) {
		const self = { postMessage: (data) => this.onmessage({ data }) };
		runInNewContext(await this.codigo, {
			self,
			fetch: consulta,
			AbortSignal,
		});
		await self.onmessage({ data });
	}
	terminate() {
		finalizados++;
	}
}
const ctx = {
	window,
	localStorage,
	document: {
		currentScript: { src: 'https://exemplo.test/dist/run.js' },
	},
	Worker,
	URL,
	Blob,
	AbortSignal,
	setTimeout,
	clearTimeout,
	fetch: (url) => {
		diretas++;
		return consulta(url);
	},
};
runInNewContext(codigo, ctx);
const cliente = window.ECONIDX;
const [a, b] = await Promise.all([
	cliente.getIndices(),
	cliente.getIndices(),
]);
assert.equal(a.tr.current, fonte.indices.tr.current);
assert.equal(a, b);
assert.equal(diretas, 0);
assert.equal(workers, 1);
assert.equal(finalizados, 1);
await window.clearIndices();
assert.equal(cache.size, 0);
falha = true;
assert.equal(await cliente.getIndices(), null);
assert.equal(diretas, 1);
falha = false;
ctx.Worker = undefined;
assert.equal((await cliente.getIndices()).tr.current, a.tr.current);
console.log(
	'Worker incorporado, concorrência, recuperação e indisponibilidade validados',
);
