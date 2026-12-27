import type { catalogar } from '../motor/catalogo.ts';
import type { validarEntrega } from '../motor/pacote.ts';
import {
	arredondar,
	dataMes,
	escala,
	exigir,
	mes,
	soma,
} from '../motor/calculo.ts';

const percentual = (v: number, casas = 4) =>
	v.toLocaleString('pt-BR', {
		style: 'percent',
		minimumFractionDigits: casas,
		maximumFractionDigits: casas,
	});

export function origem(
	pacote: ReturnType<typeof validarEntrega>['pacote'],
	selecoes: ReturnType<typeof catalogar>['selecoes'],
) {
	const { a, m, j } = pacote.d['433'];
	const ano = a.slice(-12);
	const unidade = escala('433');
	const media = j[12][2];
	const proximo = selecoes['433'].estimativas.find(
		(e) => e.prazo === 1,
	);
	exigir(
		media !== null &&
			ano.length === 12 &&
			media === arredondar(soma(ano) / (12 * unidade)),
		'Média do IPCA incompatível com as observações',
	);
	exigir(
		proximo && Number.isFinite(proximo.valor),
		'Estimativa mensal do IPCA ausente',
	);
	return `<div class="origens">
<div><h3>Observação da fonte</h3>
<strong>${percentual(ano[11] / unidade, 2)}</strong>
<small>IPCA de ${m}</small>
<p>O IBGE apurou essa taxa. A API registra o valor divulgado, sem ajuste por modelo.</p>
<a href="api/v1/series/433.json">Consultar a série</a></div>
<div><h3>Cálculo com dados oficiais</h3>
<strong>${percentual(media)}</strong>
<small>Média mensal de ${dataMes(mes(m) - 11)} a ${m}</small>
<p>A soma das 12 taxas mensais é ${percentual(soma(ano) / unidade, 2)}. Divida por 12 para conferir a média, sem inferência.</p>
<a href="#conferir">Recalcular a média</a></div>
<div><h3>Estimativa experimental</h3>
<strong>${percentual(proximo.valor)}</strong>
<small>Projeção do IPCA para ${dataMes(mes(m) + 1)}</small>
<p>O aprendizado usa o passado para estimar o próximo mês. Só a divulgação permite medir o erro.</p>
<a href="#aprendizado">Ver erros nos testes</a></div>
</div>`;
}
