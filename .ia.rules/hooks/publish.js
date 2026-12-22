const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const { writeFileSync, renameSync } = require('node:fs');
const { randomUUID } = require('node:crypto');

exports.execute = function executar({ rootDir, operation, args }) {
	const inicio = Date.now();
	if (
		operation !== 'publish' ||
		resolve(rootDir) !== resolve(__dirname, '../..') ||
		args.some((a) => a !== '--')
	) {
		throw new Error('Contexto de publicação incompatível');
	}
	const opts = { cwd: rootDir, stdio: 'inherit', windowsHide: true };
	const ci = process.env.GITHUB_ACTIONS === 'true';
	if (ci && process.env.GITHUB_REF !== 'refs/heads/main')
		throw new Error('Apenas main validada');
	const destino = '__tmp__pages';
	const novo = destino + '-' + randomUUID();
	execFileSync(
		process.execPath,
		[
			'scripts/site.ts',
			'dados/indicadores.json',
			novo,
			'origin/main',
		],
		opts,
	);
	// Só promover a saída completa. A pasta anterior permanece intacta.
	const ponteiro = resolve(rootDir, novo + '.txt');
	writeFileSync(ponteiro, novo, { flag: 'wx' });
	renameSync(ponteiro, resolve(rootDir, destino + '.txt'));
	const fim = Date.now();
	return {
		contract: 1,
		hook: 'publish',
		phase: 'main',
		status: 'succeeded',
		code: 'SITE_PREPARADO',
		changed: true,
		artifacts: [novo],
		diagnostics: [],
		metrics: {},
		state: {},
		startedAt: new Date(inicio).toISOString(),
		finishedAt: new Date(fim).toISOString(),
		durationMs: fim - inicio,
	};
};
