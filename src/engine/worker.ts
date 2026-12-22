import { consultarArquivo } from './publicacao.js';

// FIX-BUG: o Worker não instancia outro cliente nem depende de localStorage.
self.onmessage = async ({ data }) => {
	if (data?.type !== 'update') return;
	try {
		const indices = await consultarArquivo(data.url);
		self.postMessage({ type: 'indices', indices });
	} catch {
		self.postMessage({
			type: 'error',
			error: 'Arquivo de índices indisponível',
		});
	}
};
