import { getValidBCBDate } from '../engine/utils.js';

export type TURLs = {
	current?: string;
	avg?: string;
	prazo?: string;
};
type urlstypes = 'current' | 'avg' | 'prazo';

const alias: Record<PropertyKey, string> = {
	bcb: `https://api.bcb.gov.br/dados/serie/bcdata.sgs.#{code}/dados`,
};

const APIs: Record<PropertyKey, TURLs & Record<PropertyKey, string>> =
	{
		bcb: {
			prazo: `${alias.bcb}/ultimos/#{prazo}?formato=json`,
			avg: `${alias.bcb}?formato=json&dataInicial=#{inicial}`,
			current: `${alias.bcb}?formato=json`,
		},
	};

export function strParser(
	str: string,
	key: PropertyKey,
	to: any,
): string {
	const pattern = new RegExp(`#\\{${String(key)}\\}`, 'g');
	return str.replace(pattern, String(to));
}

export function apiParser(
	str: [string, urlstypes],
	key: PropertyKey,
	to: any,
): string {
	const [api, type] = str;

	if (!APIs[api] || !APIs[api][type]) {
		throw new Error(`'${api}.${type}': Não é uma API válida.`);
	}

	return strParser(APIs[api][type], key, to);
}

export function bcb_url(
	code: number,
	from: urlstypes,
	prazo?: number | null,
	inicial?: number | string | null,
): string {
	let url = apiParser(['bcb', from], 'code', code);

	if (prazo) {
		url = strParser(url, 'prazo', prazo);
	}

	if (inicial) {
		url = strParser(
			url,
			'inicial',
			typeof inicial === 'string' ? inicial : (
				getValidBCBDate(inicial, undefined, '/')
			),
		);
	}

	return url;
}
