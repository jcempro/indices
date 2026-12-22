import cfg from '../config/indicadores.json' with { type: 'json' };

type Registro = { current: number; updated?: string; avg?: number };
export type Indices = Record<string, Registro>;
export type Resposta = { indices: Indices; updated?: string };

export function validarTR(dados: Resposta, agora = Date.now()) {
	const tr = dados?.indices?.tr;
	if (
		!Number.isFinite(tr?.current) ||
		![dados?.updated, tr?.updated].every(
			(s) =>
				typeof s === 'string' &&
				Date.parse(s) > 0 &&
				Date.parse(s) <= agora,
		)
	)
		throw Error('TR publicada inválida');
	return dados;
}

// FIX-BUG: o Worker legado pode encerrar antes da primeira consulta sem resolver a promessa.
export function leitorLegado(
	consultar: () => Promise<Indices | null>,
	estatico: () => Promise<Resposta>,
	prazo = cfg.legado.esperaClienteMs,
) {
	let travado = false;
	return async () => {
		if (!travado) {
			let timer: ReturnType<typeof setTimeout> | undefined;
			try {
				const indices = await Promise.race([
					consultar(),
					new Promise<null>((resolve) => {
						timer = setTimeout(() => {
							travado = true;
							resolve(null);
						}, prazo);
					}),
				]);
				if (
					indices &&
					Object.values(indices).some((x) =>
						Number.isFinite(x?.current),
					)
				)
					return {
						origem: 'Cliente anterior',
						dados: { indices } as Resposta,
					};
			} catch {
				// A falha do cliente não elimina a última publicação datada.
			} finally {
				clearTimeout(timer);
			}
		}
		return {
			origem: 'Arquivo publicado',
			dados: validarTR(await estatico()),
		};
	};
}
