import { tolerancia } from '../motor/selecao.ts';
import type { catalogar } from '../motor/catalogo.ts';

type Catalogo = ReturnType<typeof catalogar>;
const rotulos = {
	referencia: 'Referência',
	geral: 'Geral',
	recente: 'Recente',
	sazonal: 'Sazonal',
	atenuado: 'Atenuado',
};
const numero = (v: number) =>
	v.toLocaleString('pt-BR', {
		minimumFractionDigits: 4,
		maximumFractionDigits: 4,
	});

export function desempenho({
	catalogo,
	selecoes,
}: Pick<Catalogo, 'catalogo' | 'selecoes'>) {
	const margem = (tolerancia * 100).toLocaleString('pt-BR') + '%';
	const itens = catalogo
		.filter((c) => c.aprendizado)
		.map((c) => ({ ...c, s: selecoes[c.id] }));
	const avaliados = itens.filter((c) => c.s.teste);
	const gerais = itens.filter(
		(c) => c.s.escolha.modelo === 'geral',
	).length;
	const simples = itens.filter(
		(c) => c.s.escolha.modelo === 'referencia',
	).length;
	const especialistas = itens.length - gerais - simples;
	const resumo = [1, 12]
		.map((prazo, p) => {
			let menor = 0,
				maior = 0,
				igual = 0;
			const exemplos: { nome: string; delta: number }[] = [];
			for (const { nome, s } of avaliados) {
				const { base, regra } = s.teste!.erros[p];
				const diferenca = regra[0] - base[0];
				if (diferenca < 0) menor++;
				else if (diferenca > 0) maior++;
				else igual++;
				if (base[0] > 0)
					exemplos.push({ nome, delta: diferenca / base[0] });
			}
			exemplos.sort((a, b) => a.delta - b.delta);
			const extremos = [exemplos[0], exemplos.at(-1)].flatMap(
				(e, i) => {
					if (!e || (i ? e.delta <= 0 : e.delta >= 0)) return [];
					const pct = Math.abs(e.delta).toLocaleString('pt-BR', {
						style: 'percent',
						maximumFractionDigits: 1,
					});
					return [
						e.nome.replaceAll('&', '&amp;') +
							' teve erro ' +
							pct +
							(i ? ' maior' : ' menor'),
					];
				},
			);
			return `<div><h3>${prazo === 1 ? '1 mês' : '12 meses'}</h3>
		<p><strong>${menor} de ${avaliados.length}</strong> com erro menor</p>
		<div class="barra" aria-hidden="true"><span style="flex:${menor}"></span><span style="flex:${igual}"></span><span style="flex:${maior}"></span></div>
		<p>Melhora em ${menor} · Empate em ${igual} · Piora em ${maior}</p>
		${extremos.length ? '<p class="nota">' + extremos.join('. ') + '.</p>' : ''}</div>`;
		})
		.join('');
	const linhas = itens
		.map(({ nome, s, serie }) => {
			const { modelo, janela } = s.escolha;
			const fator = s.unidade === '%' ? 1 : 100;
			const teste = s.teste;
			const valores =
				teste?.erros
					.map(
						({ base, regra, prazo, acertos }) =>
							`<td data-prazo="${prazo === 1 ? '1 mês' : '12 meses'}">${numero(base[0] * fator)} → <strong>${numero(regra[0] * fator)}</strong><br><span class="nota">${acertos}/${teste.cortes} acertos · ${acertos === teste.cortes ? 'Aprovado' : 'Fora da meta'}</span></td>`,
					)
					.join('') ?? '<td colspan="2">Sem teste completo</td>';
			return `<tr><th scope="row"><a href="${serie}">${nome.replaceAll('&', '&amp;')}</a></th><td>${rotulos[modelo]} · ${janela} meses</td>${valores}</tr>`;
		})
		.join('');
	const aprovadas = (prazo: number) =>
		avaliados.filter(
			({ s }) =>
				s.teste!.erros.find((e) => e.prazo === prazo)?.acertos ===
				s.teste!.cortes,
		).length;
	const amostras = [
		...new Set(avaliados.map(({ s }) => s.teste!.cortes)),
	];
	const meses = itens.map((c) => c.m!).sort();
	const periodo =
		meses[0] === meses.at(-1) ?
			meses[0]
		:	meses[0] + ' a ' + meses.at(-1);
	return `<p class="selo">ESTIMATIVAS EXPERIMENTAIS · ÚLTIMAS COMPETÊNCIAS POR SÉRIE · ${periodo}</p>
	<p class="intro">Escolha atual para ${itens.length} indicadores · <strong>${gerais} com modelo geral</strong> · <strong>${especialistas} com modelo especializado</strong> · <strong>${simples} com a referência</strong>.</p>
	<p>A referência projeta a média histórica. Em cada atualização, comparamos o modelo geral com um especialista por família de indicadores. Só aplicamos um ajuste se reduzir o erro em 1 e 12 meses, sem piorar o viés nem as superestimativas.</p>
	${
		avaliados.length ?
			`<div class="placar">${resumo}</div>
	<p>Repetimos a escolha em ${amostras.length === 1 ? amostras[0] : 'até 24'} datas por série, usando apenas o passado em cada decisão. Comparamos o erro absoluto médio (MAE) da regra com o da referência. Os números medem as decisões históricas, que podem diferir da escolha atual.</p>`
		:	'<p>Ainda não há cortes suficientes para avaliar a regra.</p>'
	}
	<p>A <a href="#desempenho">aprovação por prazo</a> exige que todos os testes fiquem na faixa de ±${margem} do valor observado. Em 1 mês, ${aprovadas(1)} de ${avaliados.length} séries cumpriram o critério. Em 12 meses, ${aprovadas(12)} de ${avaliados.length}.</p>
<p class="nota">Os períodos de 12 meses se sobrepõem. O histórico atual pode conter revisões e não reproduz atrasos de divulgação. Ganhos passados não garantem ganho futuro.</p>
	<details><summary>Escolha atual e erros por indicador</summary>
	<p>Leia da esquerda para a direita, da referência para a regra. Erros em pontos percentuais, quanto menores, melhor. O nome abre o JSON da série. Cada acerto admite até <a href="#desempenho">${margem} de erro relativo</a> sobre o valor observado.</p>
	<table class="resultados" aria-label="Erro absoluto médio em pontos percentuais"><thead><tr><th scope="col">Indicador</th><th scope="col">Escolha atual</th><th scope="col">1 mês</th><th scope="col">12 meses</th></tr></thead><tbody>${linhas}</tbody></table></details>`;
}
