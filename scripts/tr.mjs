import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';

const destino = 'dist/indices.json';
assert.equal(
	process.env.GITHUB_ACTIONS,
	'true',
	'Usar somente na revisão temporária do Actions',
);
assert.match(
	execFileSync('git', ['branch', '--show-current'], {
		encoding: 'utf8',
	}).trim(),
	/^dados\/\d+-\d+$/,
);
const base = JSON.parse(readFileSync(destino, 'utf8'));
const pasta = mkdtempSync(resolve('__tmp__tr-'));
try {
	execFileSync(process.execPath, [resolve('dist/run.js')], {
		cwd: pasta,
		timeout: 90000,
		windowsHide: true,
	});
	const candidato = JSON.parse(
		readFileSync(join(pasta, 'indices.json'), 'utf8'),
	);
	// PROTECAO: o cliente anterior devolve zero sem src em falha de rede.
	assert(
		candidato.indices.tr.src?.[0]?.startsWith(
			'https://api.bcb.gov.br/dados/serie/bcdata.sgs.226/dados?',
		),
	);
	for (const id of Object.keys(base.indices)) {
		const x = candidato.indices[id];
		assert(
			Number.isFinite(x.current) &&
				Date.parse(x.updated) >=
					Date.parse(base.indices[id].updated) &&
				Date.parse(x.updated) <= Date.now(),
		);
		for (const campo of Object.keys(base.indices[id]))
			assert(Object.hasOwn(x, campo));
	}
	assert(
		Date.parse(candidato.updated) >= Date.parse(base.updated) &&
			Date.parse(candidato.updated) <= Date.now(),
	);
	writeFileSync(destino, JSON.stringify(candidato, null, 2));
} catch (e) {
	console.warn(
		'TR anterior mantida. Falha de coleta ou validação.',
		e.message,
	);
}
