import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const carregar = createRequire(import.meta.url);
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
