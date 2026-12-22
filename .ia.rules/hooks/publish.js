const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');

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
	execFileSync(
		process.execPath,
		[
			'scripts/site.ts',
			'dados/indicadores.json',
			destino,
			ci ? 'HEAD' : 'origin/main',
		],
		opts,
	);
	const fim = Date.now();
	return {
		contract: 1,
		hook: 'publish',
		phase: 'main',
		status: 'succeeded',
		code: 'SITE_PREPARADO',
		changed: true,
		artifacts: [destino],
		diagnostics: [],
		metrics: {},
		state: {},
		startedAt: new Date(inicio).toISOString(),
		finishedAt: new Date(fim).toISOString(),
		durationMs: fim - inicio,
	};
};
