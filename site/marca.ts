// Inventário fechado compartilhado pela montagem e pela promoção do Pages.
export const formatos = {
	simbolo: [128, 512, 2048],
	horizontal: [460, 1380, 2760],
	vertical: [400, 1200, 2400],
};
export const variantes = [
	'positiva',
	'negativa',
	'preta',
	'branca',
	'cinza',
];
export const identidade = [
	'favicon.ico',
	'site.webmanifest',
	...[
		'index.html',
		'manual.css',
		'social.png',
		'icone.svg',
		'manrope-LICENSE.txt',
		'ibm-plex-mono-LICENSE.txt',
		'manrope-400.woff2',
		'manrope-600.woff2',
		'manrope-700.woff2',
		'ibm-plex-mono-400.woff2',
		...[16, 32, 48, 96, 180, 192, 512].map(
			(n) => 'icone-' + n + '.png',
		),
		...Object.entries(formatos).flatMap(([tipo, tamanhos]) =>
			variantes.flatMap((cor) => {
				const base = tipo + '-' + cor;
				return [
					base + '.svg',
					...tamanhos.map((n) => base + '-' + n + '.png'),
				];
			}),
		),
	].map((nome) => 'marca/' + nome),
];
