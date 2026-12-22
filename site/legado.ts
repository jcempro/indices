import { leitorLegado, type Indices } from './consulta-legada.ts';
import cfg from '../config/indicadores.json' with { type: 'json' };

const cliente = window as unknown as {
	ECONIDX: { getIndices: () => Promise<Indices | null> };
	clearIndices: () => Promise<void>;
};
const painel = document.getElementById('indices')!;
const botao = document.querySelector<HTMLButtonElement>('#refresh')!;
const consulta = leitorLegado(
	() => cliente.ECONIDX.getIndices(),
	async () => {
		const r = await fetch('dist/indices.json', {
			credentials: 'omit',
			redirect: 'error',
			cache: 'no-cache',
			signal: AbortSignal.timeout(cfg.legado.esperaArquivoMs),
		});
		if (!r.ok) throw Error('TR indisponível');
		return r.json();
	},
);

function texto(tag: string, valor: string) {
	const el = document.createElement(tag);
	el.textContent = valor;
	return el;
}
async function atualizar() {
	botao.disabled = true;
	painel.textContent = 'Carregando índices…';
	try {
		const { origem, dados } = await consulta();
		painel.replaceChildren(texto('p', origem));
		for (const [nome, x] of Object.entries(dados.indices)) {
			if (!Number.isFinite(x?.current)) continue;
			const bloco = document.createElement('div');
			bloco.className = 'indice';
			const formatar = (n: number) =>
				nome.toLowerCase().includes('câmbio') ?
					'R$ ' + n.toFixed(4)
				:	n.toFixed(2) + '%';
			bloco.append(
				texto('h3', nome.toUpperCase()),
				texto('p', 'Atual: ' + formatar(x.current)),
			);
			if (Number.isFinite(x.avg))
				bloco.append(texto('p', 'Média: ' + formatar(x.avg!)));
			const data = x.updated ?? dados.updated;
			if (data)
				bloco.append(
					texto(
						'small',
						'Última atualização: ' +
							new Date(data).toLocaleString('pt-BR'),
					),
				);
			painel.append(bloco);
		}
	} catch {
		painel.textContent =
			'Consulta indisponível. Tente atualizar novamente.';
	} finally {
		botao.disabled = false;
	}
}
painel.setAttribute('aria-live', 'polite');
botao.onclick = atualizar;
document.getElementById('checkStorage')!.onclick = () => {
	try {
		console.log(
			'Conteúdo do Storage',
			JSON.parse(
				localStorage.getItem('economic_indices_data') ?? 'null',
			),
		);
		alert(
			'Verifique o console para ver o conteúdo do armazenamento.',
		);
	} catch {
		alert('Armazenamento indisponível.');
	}
};
document.getElementById('clearStorage')!.onclick = async () => {
	try {
		await cliente.clearIndices();
	} catch {
		alert('Não foi possível limpar o armazenamento.');
	}
};
void atualizar();
