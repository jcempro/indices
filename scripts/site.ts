import { razao } from '../motor/calculo.ts';
import {
	mkdirSync,
	readFileSync,
	writeFileSync,
	existsSync,
} from 'node:fs';
import { execFileSync } from 'node:child_process';
import { build, transform, stop } from 'esbuild';
import { join, resolve } from 'node:path';
import { catalogar } from '../motor/catalogo.ts';
import { validarEntrega } from '../motor/pacote.ts';
import { exigir } from '../motor/calculo.ts';
import { modelos, agregar } from '../motor/modelos.ts';
import { validarExtras } from '../motor/complementos.ts';
import { validarClientes } from '../motor/legado.ts';
import { validarTR } from '../site/consulta-legada.ts';
import { desempenho } from '../site/desempenho.ts';
import { origem } from '../site/origem.ts';
import { identidade } from '../site/marca.ts';

const [arquivo, saida, ref = 'origin/main'] = process.argv.slice(2);
exigir(
	arquivo && saida && !existsSync(saida),
	'Informe pacote e destino novo',
);
exigir(['HEAD', 'origin/main'].includes(ref), 'Referência inválida');
const entrega = validarEntrega(readFileSync(arquivo));
const { pacote } = entrega;
const complementos = JSON.parse(
	readFileSync('dados/complementos.json', 'utf8'),
);
const extras = validarExtras(
	complementos,
	Date.now(),
	false,
	process.env.GITHUB_EVENT_NAME === 'push' &&
		process.env.GITHUB_REF === 'refs/heads/dev',
);
const { dados, arquivos, catalogo, selecoes } = catalogar(
	entrega,
	complementos,
);
const revisao = execFileSync(
	'git',
	['rev-parse', '--verify', ref + '^{commit}'],
	{ encoding: 'utf8' },
).trim();
const legado = (arquivo: string) =>
	execFileSync('git', [
		'show',
		'142502fd7e149278f40cdc38a79e3215b3d85b7a:' + arquivo,
	]);
const clientes = validarClientes(legado);
const arquivoTR =
	(
		(process.env.GITHUB_ACTIONS === 'true' ||
			process.env.TR_CONFERIDA === '1') &&
		existsSync('__tmp__tr-conferida.json')
	) ?
		readFileSync('__tmp__tr-conferida.json')
	:	execFileSync('git', ['show', revisao + ':dist/indices.json']);
validarTR(JSON.parse(arquivoTR.toString()));
const out = resolve(saida);
mkdirSync(out);
for (const pasta of ['dist', 'assets/js', 'api/v1/series'])
	mkdirSync(join(out, pasta), { recursive: true });
const gravar = (nome: string, v: string | Uint8Array) =>
	writeFileSync(join(out, nome), v, { flag: 'wx' });
const json = (nome: string, v: unknown) =>
	gravar('api/v1/' + nome + '.json', JSON.stringify(v));
// PROTECAO: publicar unicamente os artefatos legados do commit selecionado.
for (const [nome, bytes] of clientes)
	gravar(nome === 'dist/run.js' ? 'dist/run-v1.js' : nome, bytes);
const worker = await build({
	entryPoints: ['src/engine/worker.ts'],
	bundle: true,
	format: 'iife',
	minify: true,
	write: false,
});
const navegador = await build({
	entryPoints: ['src/run.ts'],
	bundle: true,
	format: 'iife',
	minify: true,
	write: false,
	external: ['fs/promises', 'path'],
	plugins: [
		{
			name: 'cliente-estatico',
			setup(b) {
				// O navegador consulta a publicação. Apenas o cliente Node usa conectores locais.
				b.onResolve(
					{
						filter:
							/^(virtual:worker|\.\.\/config\.js|\.\/(engine\/)?utils\.js)$/,
					},
					({ path }) => ({ path, namespace: 'cliente' }),
				);
				b.onLoad(
					{ filter: /.*/, namespace: 'cliente' },
					({ path }) => ({
						contents:
							path === 'virtual:worker' ?
								'export default ' +
								JSON.stringify(worker.outputFiles[0].text)
							: path.endsWith('/utils.js') ?
								'export const isNodeEnvironment=()=>false'
							:	'export const SOURCES={}',
					}),
				);
			},
		},
	],
});
gravar(
	'dist/run.js',
	"if(typeof window==='undefined'){\n" +
		clientes.get('dist/run.js')!.toString() +
		'\n}else{\n' +
		navegador.outputFiles[0].text +
		'\n}',
);
gravar('dist/indices.json', arquivoTR);
gravar('dist/indices-v1.json', legado('dist/indices.json'));
gravar('.nojekyll', '');
gravar('CNAME', legado('CNAME'));
gravar('anbima-cpa.svg', readFileSync('site/anbima-cpa.svg'));
mkdirSync(join(out, 'marca'));
for (const nome of identidade)
	gravar(nome, readFileSync(join('site', nome)));
const demo = legado('index.html').toString();
const carregador = /<script>[^<]*assets\/js\/main\.js[^<]*<\/script>/;
exigir(carregador.test(demo), 'Revisar carregador legado');
gravar(
	'legado.html',
	demo.replace(
		carregador,
		'<script defer src="dist/run.js"></script><script defer src="demo.js"></script>',
	),
);
gravar('indicadores.json', JSON.stringify(pacote));
json('complementos', complementos);
const corte = dados['433'].m;
for (const [nome, conteudo] of arquivos)
	gravar(nome, JSON.stringify(conteudo));
for (const [chave, modelo] of Object.entries(
	modelos(pacote, corte, extras),
))
	json(chave, modelo);
const pct = (n: number) =>
	n.toLocaleString('pt-BR', {
		style: 'percent',
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
const linhas = catalogo
	.filter((c) => c.disponivel)
	.map(({ id, nome, escala, serie, fonte, produtor, canal, sgs }) => {
		const { m, a } = dados[id];
		const titulo = nome.replaceAll('&', '&amp;');
		const linkFonte = fonte!.replaceAll('&', '&amp;');
		const identificacao = (
			sgs ?
				produtor + ' · SGS ' + sgs
			:	produtor + ' · ' + canal).replaceAll('&', '&amp;');
		const valores = a
			.slice(razao(id) ? -13 : -12)
			.map((v) => v / escala);
		const ultimo =
			razao(id) ?
				valores.at(-1)! / valores.at(-2)! - 1
			:	valores.at(-1)!;
		return `<tr><th scope="row"><a href="${serie}" aria-label="${titulo} · histórico e aprendizado em JSON">${titulo}</a><small>${m}</small></th><td>${m}</td><td>${pct(ultimo)}</td><td>${pct(agregar(id, valores))}</td><td><a href="${linkFonte}" aria-label="Fonte de ${titulo} · ${identificacao}">Fonte</a></td></tr>`;
	})
	.join('');
// Conservar o aviso da dependência que será incorporada ao lab.js.
const licencaPreact = readFileSync(
	'node_modules/preact/LICENSE',
	'utf8',
)
	.replaceAll('\r\n', '\n')
	.trim()
	.replaceAll('&', '&amp;')
	.replaceAll('<', '&lt;')
	.replaceAll('>', '&gt;');
const html = readFileSync('site/index.html', 'utf8')
	.replaceAll('\r\n', '\n')
	.replace('{{licencaPreact}}', () => licencaPreact)
	.replace(
		'<body>',
		'<body data-hash="' +
			pacote.h +
			'" data-extra="' +
			complementos.h +
			'">',
	)
	.replace('{{linhas}}', linhas)
	.replace('{{origem}}', origem(pacote, selecoes))
	.replace('{{desempenho}}', desempenho({ catalogo, selecoes }))
	.replace('{{corte}}', corte)
	.replace(
		'{{faltantes}}',
		catalogo
			.filter((c) => !c.disponivel)
			.map(
				(c) =>
					(c.documentacao ?
						'<a href="' + c.documentacao + '">' + c.nome + '</a>'
					:	c.nome) +
					' ainda não tem série com histórico e permissão de redistribuição verificados. ',
			)
			.join(''),
	);
gravar('index.html', html);
for (const nome of ['mensal', 'anual'])
	console.log(
		nome,
		readFileSync(join(out, 'api/v1/' + nome + '.json')).length,
		'bytes',
	);
gravar(
	'404.html',
	'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Endereço indisponível</title><link rel="stylesheet" href="/estilo.css"><main><h1>Endereço indisponível</h1><a href="/">Consultar os indicadores</a></main></html>',
);
gravar(
	'estilo.css',
	(
		await transform(readFileSync('site/estilo.scss', 'utf8'), {
			loader: 'css',
			minify: true,
		})
	).code,
);
await build({
	entryPoints: { lab: 'site/lab.tsx', demo: 'site/legado.ts' },
	bundle: true,
	minify: true,
	jsx: 'automatic',
	jsxImportSource: 'preact',
	target: 'es2022',
	outdir: out,
});
await stop();
console.log('Artefatos validados', saida, pacote.h);
