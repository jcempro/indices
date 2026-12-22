import { createHash } from 'node:crypto';
import { exigir } from './calculo.ts';

// Arquivos públicos verificados em origin/main 142502f. Mudança exige revisão dos contratos.
const clientes = {
	'dist/run.js':
		'cc32771da1154569017fb216ebccaf87ef0c03ef755a4ac9a132f41b06f28e09',
	'assets/js/main.js':
		'682d63bf8b63a8b5468fd7cb7a0bde89791072f702970a4ef40031a8a0cc0738',
} as const;

export function validarClientes(ler: (arq: string) => Buffer) {
	const arquivos = new Map<string, Buffer>();
	for (const [nome, sha] of Object.entries(clientes)) {
		const bytes = ler(nome);
		exigir(
			createHash('sha256').update(bytes).digest('hex') === sha,
			'Cliente legado alterado. Revalidar navegador e Node antes de promover ' +
				nome,
		);
		arquivos.set(nome, bytes);
	}
	return arquivos;
}
