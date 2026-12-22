import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const argumentos = process.argv.slice(2);
const runtime = '.ia.rules/core/runtime/scripts/repo-tools.js';
if (existsSync(runtime)) {
	const resultado = spawnSync(
		process.execPath,
		[runtime, 'agent:autoupdate', ...argumentos],
		{ stdio: 'inherit', windowsHide: true },
	);
	if (resultado.error) throw resultado.error;
	process.exitCode = resultado.status ?? 1;
} else {
	const arquivo =
		process.env.GOVERNANCE_ZIP || '__tmp__ft001/agents-v0.1.25.zip';
	const sha =
		'60670e860eafedf7a00a1878abc3bdc10fa43b97863a1fd782b8c420c7443e33';
	if (!existsSync(arquivo))
		throw Error(
			'Fornecer GOVERNANCE_ZIP de Axiotrel/governance v0.1.25 para pré-verificação',
		);
	if (
		createHash('sha256')
			.update(readFileSync(arquivo))
			.digest('hex') !== sha
	)
		throw Error('ZIP divergente');
	const ler = (nome) =>
		JSON.parse(
			spawnSync('tar', ['-xOf', arquivo, nome], {
				maxBuffer: 8388608,
				encoding: 'utf8',
				windowsHide: true,
			}).stdout,
		);
	const pkg = ler('package.json'),
		manifesto = ler('release.json');
	if (
		pkg.version !== '0.1.25' ||
		pkg.agentsUpstream.upstreamRepository !== 'Axiotrel/governance' ||
		!pkg.agentsUpstream.predecessorRepositories.includes(
			'JeanCarloEM/agents.md',
		)
	)
		throw Error('Origem incompatível');
	console.log(
		'Axiotrel/governance v0.1.25',
		sha,
		manifesto.files.length,
		'entradas. AGENTS.md legado não gerenciado. Instalação pendente de conciliação.',
	);
	if (argumentos.includes('--dry-run'))
		console.log(
			'Preservar memória e hooks locais. Conferir AGENTS.md e núcleo .ia.rules antes de instalar. Nenhuma escrita.',
		);
	else if (argumentos.includes('--check')) process.exitCode = 2;
	else
		throw Error(
			'Troca de governança não aplicada. A pré-verificação não executa código do ZIP.',
		);
}
