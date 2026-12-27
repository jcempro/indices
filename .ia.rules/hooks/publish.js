const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const {
	writeFileSync,
	renameSync,
	copyFileSync,
	mkdtempSync,
	rmSync,
} = require('node:fs');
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
	// Na promoção assistida, reproduzir a CI sem limpar dependências nem
	// incorporar edições de trabalho. A automação já tem seu checkout isolado.
	const isolado = !ci && process.env.INDICES_BUILD_CI === '1';
	const pasta =
		isolado ?
			mkdtempSync(resolve(rootDir, '__tmp__build-'))
		:	rootDir;
	try {
		if (isolado) {
			execFileSync(
				'git',
				['diff', '--cached', '--quiet', 'HEAD'],
				opts,
			);
			execFileSync(
				'git',
				[
					'checkout-index',
					'--all',
					'--prefix=' + pasta.replaceAll('\\', '/') + '/',
				],
				opts,
			);
			copyFileSync(
				resolve(pasta, 'operacao/dependencias.json'),
				resolve(pasta, 'package-lock.json'),
			);
			execFileSync(
				process.execPath,
				[
					process.env.npm_execpath,
					'ci',
					'--ignore-scripts',
					'--no-fund',
					'--no-audit',
				],
				{ ...opts, cwd: pasta, timeout: 120000 },
			);
		}
		execFileSync(
			process.execPath,
			[
				'scripts/site.ts',
				'dados/indicadores.json',
				resolve(rootDir, novo),
				'origin/main',
			],
			{ ...opts, cwd: pasta },
		);
	} finally {
		if (isolado)
			rmSync(pasta, { recursive: true, force: true, maxRetries: 3 });
	}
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
