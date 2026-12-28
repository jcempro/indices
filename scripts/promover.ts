import { execFileSync } from 'node:child_process';
import {
	readFileSync,
	rmSync,
	writeFileSync,
	readdirSync,
	lstatSync,
} from 'node:fs';
import { resolve, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { strict as assert } from 'node:assert';
import { catalogar } from '../motor/catalogo.ts';
import { validarEntrega, preservar } from '../motor/pacote.ts';
import { validarExtras } from '../motor/complementos.ts';
import { modelos } from '../motor/modelos.ts';
import { validarTR } from '../site/consulta-legada.ts';
import { desempenho } from '../site/desempenho.ts';
import { origem } from '../site/origem.ts';
import { identidade } from '../site/marca.ts';

const [modo, confirmado] = process.argv.slice(2);
assert(['ensaiar', 'preparar', 'promover'].includes(modo));
const env = {
	...process.env,
	GIT_INDEX_FILE: resolve('__tmp__index-' + randomUUID()),
};
process.once('exit', () =>
	rmSync(env.GIT_INDEX_FILE, { force: true }),
);
const executar = (args: string[], input?: Buffer | string) =>
	execFileSync('git', args, { input, env, windowsHide: true });
const git = (...args: string[]) => executar(args).toString().trim();
const main = git('rev-parse', 'origin/main'),
	fonte = git('rev-parse', 'HEAD');
const remote = (ref: string) =>
	git(
		'ls-remote',
		'--exit-code',
		'origin',
		'refs/heads/' + ref,
	).split(/\s/)[0];
assert.match(
	git('remote', 'get-url', 'origin'),
	/^(?:https:\/\/github\.com\/|git@github\.com:)jcempro\/indices(?:\.git)?$/i,
);
const pasta = readFileSync('__tmp__pages.txt', 'utf8').trim();
assert.match(pasta, /^__tmp__pages-[a-f0-9-]{36}$/);
const ler = (nome: string) => readFileSync(join(pasta, nome));
const json = (nome: string) => JSON.parse(ler(nome).toString());
const entrega = validarEntrega(ler('indicadores.json'));
const { pacote } = entrega;
const complementos = json('api/v1/complementos.json');
const extras = validarExtras(complementos);
const tr = validarTR(json('dist/indices.json'));
const anterior = (nome: string) =>
	executar(['show', main + ':' + nome]);
const controle = validarTR(
	JSON.parse(anterior('dist/indices.json').toString()),
);
for (const [k, x] of Object.entries(controle.indices)) {
	const y = tr.indices[k];
	assert(y && Date.parse(y.updated!) >= Date.parse(x.updated!));
	if (y.updated === x.updated) assert.deepEqual(y, x);
}
assert(Date.parse(tr.updated!) >= Date.parse(controle.updated!));
if (main !== '142502fd7e149278f40cdc38a79e3215b3d85b7a') {
	preservar(
		validarEntrega(anterior('indicadores.json'), false).pacote,
		pacote,
	);
	const anteriores = validarExtras(
		JSON.parse(anterior('api/v1/complementos.json').toString()),
		Date.now(),
		true,
		true,
	);
	preservar(
		{ d: anteriores, p: null, r: null },
		{ d: extras, p: null, r: null },
	);
}
const arquivos = [
	...identidade,
	'.nojekyll',
	'CNAME',
	'index.html',
	'legado.html',
	'404.html',
	'lab.js',
	'demo.js',
	'estilo.css',
	'anbima-cpa.svg',
	'indicadores.json',
	'dist/run.js',
	'dist/run-v1.js',
	'dist/indices.json',
	'dist/indices-v1.json',
	'assets/js/main.js',
	'api/v1/complementos.json',
	'api/v1/mensal.json',
	'api/v1/anual.json',
];
const modelo = modelos(pacote, pacote.d[433].m, extras);
for (const k of ['mensal', 'anual'] as const)
	assert.deepEqual(json('api/v1/' + k + '.json'), modelo[k]);
const {
	arquivos: recursos,
	catalogo,
	selecoes,
} = catalogar(entrega, complementos);
for (const [path, esperado] of recursos) {
	arquivos.push(path);
	assert.equal(ler(path).toString(), JSON.stringify(esperado), path);
}
const lista = readdirSync(pasta, {
	recursive: true,
	encoding: 'utf8',
})
	.filter((f) => !lstatSync(join(pasta, f)).isDirectory())
	.map((f) => f.replaceAll('\\', '/'));
assert.deepEqual(lista.sort(), arquivos.sort());
assert.equal(ler('CNAME').toString().trim(), 'indices.jcem.pro');
const html = ler('index.html').toString();
for (const nome of identidade)
	assert.deepEqual(ler(nome), executar(['show', fonte + ':site/' + nome]), nome);
assert(html.includes('href="marca/"'));
assert(html.includes('https://indices.jcem.pro/marca/social.png'));
assert(html.includes(pacote.h) && html.includes(complementos.h));
assert(!html.includes('{{'));
assert(!html.includes('api/v1/aprendizado/'));
const sobre = html.match(
	/<section id="sobre">[\s\S]*?<\/section>/,
)?.[0];
assert(sobre, 'Seção Sobre ausente');
for (const link of [
	'https://www.jeancarloem.com',
	'https://github.com/jcempro/indices/tree/dev',
	'https://github.com/jcempro/indices/blob/dev/LICENSE',
	'https://dadosabertos.bcb.gov.br/',
	'https://dados.cvm.gov.br/dataset/fi-doc-lamina',
	'https://opendatacommons.org/licenses/odbl/1-0/',
	'https://preactjs.com/',
])
	assert(
		sobre.includes('href="' + link + '"'),
		'Crédito ausente em Sobre: ' + link,
	);
assert.match(
	sobre,
	/The MIT License[\s\S]*Copyright .*Jason Miller[\s\S]*THE SOFTWARE IS PROVIDED/,
);
assert(
	html.includes(origem(pacote, selecoes)),
	'Exemplo do IPCA divergente',
);
assert.deepEqual(
	ler('anbima-cpa.svg'),
	executar(['show', fonte + ':site/anbima-cpa.svg']),
);
assert(sobre.includes('src="anbima-cpa.svg"'));
assert.match(
	sobre,
	/href="https:\/\/anbimaedu\.com\.br\/consulta-certificado\?idCertificado=[a-f0-9-]{36}" target="_blank" rel="noopener noreferrer"/,
);
assert(
	html.includes(desempenho({ catalogo, selecoes })),
	'Relatório de aprendizado divergente',
);
const fontes = html.match(
	/<details id="referencias"><summary>Fontes acadêmicas e estudo de previsão<\/summary>[\s\S]*?<\/details>/,
)?.[0];
assert(fontes, 'Referências acadêmicas ausentes ou expandidas');
for (const trecho of [
	'/operacao/previsao.md',
	'10.1016/S0169-2070(00)00065-0',
	'10.1080/00401706.1970.10488634',
	'10.1016/j.ijforecast.2022.11.005',
	'S2666143823000042',
	'rpm202512b6p.pdf',
])
	assert(fontes.includes(trecho), 'Referência ausente ' + trecho);
const tabela = html.match(
	/<section id="series">[\s\S]*?<\/section>/,
)?.[0];
const linhas = tabela?.match(/<tr><th scope="row">.*?<\/tr>/g) ?? [];
assert.equal(
	linhas.length,
	catalogo.filter((c) => c.disponivel).length,
);
for (const c of catalogo) {
	if (!c.serie) {
		if (c.documentacao) assert(html.includes(c.documentacao));
		continue;
	}
	const linha = linhas.find((l) =>
		l.includes('href="' + c.serie + '"'),
	);
	assert(
		linha?.includes(
			'href="' + c.fonte!.replaceAll('&', '&amp;') + '"',
		),
		c.id,
	);
	assert.equal(c.perfil, c.serie + '#/Machinelearning');
	assert(json(c.serie).Machinelearning?.selecao, c.id);
}
const entradas = new Map<string, Buffer>();
for (const path of arquivos) {
	assert(lstatSync(join(pasta, path)).isFile());
	const conteudo = ler(path);
	assert(conteudo.length || path === '.nojekyll');
	entradas.set(path, conteudo);
}
const workflow = '.github/workflows/run-node-cron.yml';
entradas.set(workflow, executar(['show', fonte + ':' + workflow]));
entradas.set('.github/source-revision', Buffer.from(fonte + '\n'));
entradas.set('LICENSE', anterior('LICENSE'));
// O Pages não contém a árvore de desenvolvimento. Fixar os links na fonte aprovada.
const repositorio = 'https://github.com/jcempro/indices';
const readme = executar(['show', fonte + ':README.md'])
	.toString()
	.replace(/\]\(([a-zA-Z0-9._/-]+)\)/g, (link, arquivo: string) => {
		if (arquivo === 'LICENSE') return link;
		git('cat-file', '-e', fonte + ':' + arquivo);
		return (
			'](' + repositorio + '/blob/' + fonte + '/' + arquivo + ')'
		);
	});
entradas.set(
	'README.md',
	Buffer.from(
		readme +
			'\n[Revisão publicada](' +
			repositorio +
			'/tree/' +
			fonte +
			')\n',
	),
);
git('read-tree', '--empty');
let index = '';
for (const [nome, bytes] of entradas) {
	const hash = executar(['hash-object', '-w', '--stdin'], bytes)
		.toString()
		.trim();
	index += '100644 ' + hash + '\t' + nome + '\n';
}
executar(['update-index', '--index-info'], index);
const tree = git('write-tree');
console.log({ main, fonte, tree, arquivos: entradas.size });
if (tree === git('rev-parse', main + '^{tree}')) {
	console.log('Sem mudança');
	process.exit(0);
}
if (modo === 'ensaiar') process.exit(0);
assert.equal(remote('main'), main);
const branch = 'paginas/' + tree.slice(0, 16);
if (modo === 'preparar') {
	git('merge-base', '--is-ancestor', fonte, 'origin/dev');
	const sha = git(
		'commit-tree',
		tree,
		'-p',
		main,
		'-m',
		'Atualizar site e APIs validados a partir de ' +
			fonte.slice(0, 12),
	);
	git('branch', branch, sha);
	git(
		'push',
		'origin',
		'refs/heads/' + branch + ':refs/heads/' + branch,
	);
	assert.equal(remote(branch), sha);
	writeFileSync('__tmp__candidato-' + tree + '.txt', sha);
	console.log('Candidato', sha, branch);
	if (process.env.GITHUB_OUTPUT) requireOutput(sha);
} else {
	assert.match(confirmado, /^[a-f0-9]{40}$/);
	assert.equal(remote(branch), confirmado);
	assert.equal(git('rev-parse', confirmado + '^{tree}'), tree);
	assert.equal(git('show', '-s', '--format=%P', confirmado), main);
	git('push', 'origin', confirmado + ':refs/heads/main');
	assert.equal(remote('main'), confirmado);
	console.log('Integrado', confirmado);
}
function requireOutput(sha: string) {
	writeFileSync(process.env.GITHUB_OUTPUT!, 'sha=' + sha + '\n', {
		flag: 'a',
	});
}
