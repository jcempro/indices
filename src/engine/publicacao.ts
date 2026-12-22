import { validarTR } from '../../site/consulta-legada.js';
import config from '../../config/indicadores.json' with { type: 'json' };
import type { EconomicIndices } from '../types/types.js';
export async function consultarArquivo(
	url: string,
): Promise<EconomicIndices> {
	const r = await fetch(url, {
		cache: 'no-cache',
		redirect: 'error',
		credentials: 'omit',
		signal: AbortSignal.timeout(config.legado.esperaArquivoMs),
	});
	if (!r.ok) throw Error('Falha HTTP ' + r.status);
	const { indices } = validarTR(await r.json());
	return Object.fromEntries(
		Object.entries(indices).map(([id, x]) => {
			if (
				!Number.isFinite(x.current) ||
				!x.updated ||
				!Number.isFinite(Date.parse(x.updated))
			)
				throw Error('Índice inválido');
			return [id, { ...x, updated: new Date(x.updated) }];
		}),
	);
}
export function endereco() {
	const script = document.currentScript as HTMLScriptElement | null;
	const src =
		script?.src ||
		Array.from(document.scripts).find((s) =>
			/\/dist\/run\.js(?:[?#]|$)/.test(s.src),
		)?.src;
	return src ? new URL('indices.json', src).href : config.legado.url;
}
export async function consultarWorker(
	url: string,
	codigo: string,
): Promise<EconomicIndices | null> {
	let worker: Worker | undefined,
		blob: string | undefined,
		timer: ReturnType<typeof setTimeout> | undefined;
	try {
		if (typeof Worker === 'undefined')
			throw Error('Worker indisponível');
		blob = URL.createObjectURL(
			new Blob([codigo], { type: 'application/javascript' }),
		);
		const w = (worker = new Worker(blob));
		return await new Promise<EconomicIndices>((resolve, reject) => {
			timer = setTimeout(reject, config.legado.esperaClienteMs);
			w.onmessage = ({ data }) =>
				data?.type === 'indices' && data.indices ?
					resolve(data.indices)
				:	reject();
			w.onmessageerror = reject;
			w.onerror = (e) => {
				e.preventDefault();
				reject();
			};
			w.postMessage({ type: 'update', url });
		});
	} catch {
		return consultarArquivo(url).catch(() => null);
	} finally {
		clearTimeout(timer);
		worker?.terminate();
		if (blob) URL.revokeObjectURL(blob);
	}
}
