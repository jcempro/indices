import { createHash } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';
import { exigir } from '../motor/calculo.ts';
import coleta from '../config/coleta.json' with { type: 'json' };
const { http } = coleta;
export async function baixar(url: string, zip = false) {
	exigir(new URL(url).protocol === 'https:', 'Origem sem HTTPS');
	const { bytes: max, prazoMs } = zip ? http.zip : http.json;
	for (let tentativa = 0; ; tentativa++) {
		let pausa = http.intervaloMs * 2 ** tentativa;
		try {
			const r = await fetch(url, {
				redirect: 'error',
				credentials: 'omit',
				signal: AbortSignal.timeout(prazoMs),
			});
			if (!r.ok) {
				const valor = r.headers.get('retry-after');
				if (valor)
					pausa = Math.max(
						pausa,
						Number.isFinite(+valor) ?
							+valor * 1000
						:	Date.parse(valor) - Date.now(),
					);
				if (r.status !== 429 && r.status < 500)
					tentativa = http.retentativas;
				throw Error('HTTP ' + r.status);
			}
			exigir(
				r.body &&
					Number(r.headers.get('content-length')) <= max &&
					(zip ? /zip|octet-stream/ : /json/).test(
						r.headers.get('content-type') ?? '',
					),
				'Resposta incompatível',
			);
			const blocos = [];
			let tamanho = 0;
			for await (const parte of r.body as unknown as AsyncIterable<Uint8Array>) {
				tamanho += parte.length;
				exigir(tamanho <= max, 'Limite de bytes');
				blocos.push(parte);
			}
			const dados = Buffer.concat(blocos);
			console.log(
				url,
				createHash('sha256').update(dados).digest('hex'),
			);
			return dados;
		} catch (erro) {
			if (
				tentativa >= http.retentativas ||
				!Number.isFinite(pausa) ||
				pausa > http.esperaMaximaMs
			)
				throw erro;
			await esperar(pausa);
		}
	}
}
export const json = async (url: string) =>
	JSON.parse(
		new TextDecoder('utf8', { fatal: true }).decode(
			await baixar(url),
		),
	);
