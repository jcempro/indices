import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { identidade, formatos, variantes } from '../site/marca.ts';

const ler = (nome: string) => readFileSync('site/' + nome);
const manual = ler('marca/index.html').toString();
const pagina = ler('index.html').toString();
const dominio = 'https://indices.jcem.pro/';

function tamanho(nome: string, largura: number, altura: number) {
	const bytes = ler(nome);
	assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a');
	assert.equal(bytes.readUInt32BE(16), largura, nome);
	assert.equal(bytes.readUInt32BE(20), altura, nome);
}

test('Manual distribui matrizes vetoriais e PNG nas proporções declaradas', () => {
	assert.equal(new Set(identidade).size, identidade.length);
	for (const nome of identidade) assert(ler(nome).length, nome);
	for (const [tipo, larguras] of Object.entries(formatos)) {
		for (const cor of variantes) {
			const base = tipo + '-' + cor;
			const svg = ler('marca/' + base + '.svg').toString();
			assert.doesNotMatch(svg, /<(text|image|script)\b/);
			assert(manual.includes('href="' + base + '.svg"'));
			for (const largura of larguras) {
				const nome = base + '-' + largura + '.png';
				assert(manual.includes('href="' + nome + '"'));
				const altura =
					tipo === 'simbolo' ? largura
					: tipo === 'vertical' ? (largura * 7) / 8
					: (largura * 10) / 46;
				tamanho('marca/' + nome, largura, altura);
			}
		}
	}
});

test('Ícones, prévia e referências públicas correspondem aos arquivos publicados', () => {
	for (const n of [16, 32, 48, 96, 180, 192, 512])
		tamanho('marca/icone-' + n + '.png', n, n);
	tamanho('marca/social.png', 1200, 630);
	assert.equal(ler('favicon.ico').readUInt16LE(4), 3);
	const dados = JSON.parse(
		pagina
			.split('<script type="application/ld+json">')[1]
			.split('</script>')[0],
	);
	assert.equal(dados.url, dominio);
	assert.equal(dados.image.length, 6);
	for (const item of dados.image) {
		assert(item.url.startsWith(dominio));
		tamanho(item.url.slice(dominio.length), item.width, item.height);
	}
	for (const url of dados.about.logo)
		assert(identidade.includes(url.slice(dominio.length)));
	for (const icon of JSON.parse(ler('site.webmanifest').toString())
		.icons)
		assert(identidade.includes(icon.src.slice(1)));
	for (const [html, base] of [
		[manual, dominio + 'marca/'],
		[pagina, dominio],
	]) {
		for (const [, link] of html.matchAll(
			/(?:href|src|content(?=="https:))="([^"]+)"/g,
		)) {
			const url = new URL(link, base);
			if (
				url.origin + '/' === dominio &&
				url.pathname.startsWith('/marca/') &&
				url.pathname !== '/marca/'
			)
				assert(identidade.includes(url.pathname.slice(1)), link);
		}
	}
});
