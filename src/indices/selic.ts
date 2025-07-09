import { fetchIndex } from '../engine/fetchIndex.js';
import { IndexValue } from '../types/types.js';
import { parseNumber } from '../engine/utils.js';
import { bcb_url } from './_urls.js';

export async function fetchSelic(
	fallback?: IndexValue,
): Promise<IndexValue> {
	const code = 432;

	return fetchIndex({
		url: bcb_url(code, `prazo`, 1),
		p: (data: any) => {
			if (!data?.length) return null;
			return parseNumber(data[0].valor);
		},
		fb: fallback,
		iname: 'SELIC',
		hCfg: {
			urlBuilder: () => bcb_url(code, `avg`, null, 5),
			p: (data: any) => {
				if (!Array.isArray(data)) return [];
				return data.map((item) => parseNumber(item.valor));
			},
		},
	});
}
