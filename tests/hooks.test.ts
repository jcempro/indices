import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import dependencias from '../operacao/dependencias.json' with { type: 'json' };
const carregar = createRequire(import.meta.url);
test('Instalação de CI não incorpora links ou dependências locais externas', () => {
	for (const [path, pkg] of Object.entries(dependencias.packages)) {
		if (path === '') continue;
		assert(path.startsWith('node_modules/'));
		assert(!('link' in pkg));
		assert(
			'resolved' in pkg &&
				pkg.resolved.startsWith('https://registry.npmjs.org/'),
		);
		assert('integrity' in pkg && pkg.integrity.startsWith('sha512-'));
	}
});
test('Vetos de release e de argumentos externos', () => {
	const hook = carregar('../.ia.rules/hooks/release.js');
	for (const fase of [
		'prepare',
		'verify',
		'prepareVersion',
		'projectVersion',
		'assemble',
	])
		assert.throws(() => hook[fase](), /RELEASE_NAO_APLICAVEL/);
	const publicar = carregar('../.ia.rules/hooks/publish.js');
	assert.throws(
		() =>
			publicar.execute({
				rootDir: process.cwd(),
				args: ['--send'],
				operation: 'publish',
			}),
		/incompatível/,
	);
});
