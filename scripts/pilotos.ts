// Conferência prospectiva sobre as edições imutáveis do Pages, em ordem de publicação.
import { execFileSync } from 'node:child_process';
import {
	mediaNivel,
	mes,
	exigir,
	media,
	soma,
} from '../motor/calculo.ts';
import { preparar, avaliar, apta } from '../motor/cruzamento.ts';
import cfg from '../config/pilotos.json' with { type: 'json' };
import type { Serie } from '../motor/pacote.ts';

const git = (...args: string[]) =>
	execFileSync('git', args, { encoding: 'utf8' }).trim();
type Edicao = Serie & {
	controle: string;
	Machinelearning?: {
		selecao: { estimativas: { prazo: number; valor: number }[] };
		piloto?: {
			versao: number;
			estimativas: { prazo: number; metodo: string; valor: number }[];
		};
	};
};
for (const [id, [{ prazo, metodo }]] of Object.entries(cfg.perfis)) {
	const path = 'api/v1/series/' + id + '.json';
	const historico = git(
		'log',
		'--reverse',
		'--first-parent',
		'--format=%H %cI',
		'origin/main',
		'--',
		path,
	);
	const fila = new Map<
		number,
		{
			data: string;
			revisao: string;
			controle: string;
			emissao: string;
			ativo: number;
			alternativa: number;
		}
	>();
	const fechadas = [];
	let proxima = 0;
	for (const linha of historico.split('\n').filter(Boolean)) {
		const [rev, emissao] = linha.split(' ');
		const s: Edicao = JSON.parse(git('show', rev + ':' + path));
		const ml = s.Machinelearning;
		if (!ml?.piloto) continue;
		const fim = mes(s.m);
		for (const [origem, a] of fila) {
			if (fim < origem + prazo) continue;
			const serie = preparar({ [id]: s })[id];
			const inicio = origem + 1 - serie.inicio;
			const x = serie.x.slice(inicio, inicio + prazo);
			exigir(inicio >= 0 && x.length === prazo, 'Alvo incompleto');
			const observado =
				mediaNivel(id) ? media(x) : Math.expm1(soma(x));
			fechadas.push({
				...a,
				primeiraEdicao: rev,
				observado,
				previsoes: { producao: a.ativo, [metodo]: a.alternativa },
			});
			fila.delete(origem);
		}
		const candidato = ml.piloto.estimativas.find(
			(e) => e.prazo === prazo && e.metodo === metodo,
		);
		if (fim < proxima || !candidato || ml.piloto.versao !== 1)
			continue;
		fila.set(fim, {
			data: s.m,
			revisao: rev,
			controle: s.controle,
			emissao,
			ativo: ml.selecao.estimativas.find((e) => e.prazo === prazo)!
				.valor,
			alternativa: candidato.valor,
		});
		proxima = fim + prazo;
	}
	const blocos = [];
	for (let i = 0; i + 12 <= fechadas.length; i += 12) {
		const m = avaliar(fechadas.slice(i, i + 12), id, [
			'producao',
			metodo,
		]);
		blocos.push({ medidas: m, passou: apta(m, metodo) });
	}
	console.log(
		JSON.stringify({
			id,
			prazo,
			metodo,
			pendentes: [...fila.values()],
			fechadas,
			blocos,
			revisar:
				blocos.length >= 2 && blocos.slice(-2).every((b) => b.passou),
		}),
	);
}
