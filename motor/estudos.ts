import parametros from '../config/estudos.json' with { type: 'json' };
import {
	dataMes,
	mes,
	exigir,
	media,
	mediana,
	fator,
	escala,
} from './calculo.ts';
import { treinar, metricas } from './aprender.ts';
import type { Serie } from './pacote.ts';

export function alinhar(precos: Serie, retornos: Serie, id: string) {
	const fim = Math.min(mes(precos.m), mes(retornos.m));
	const inicio =
		Math.max(
			mes(precos.m) - precos.a.length,
			mes(retornos.m) - retornos.a.length,
		) + 1;
	exigir(fim >= inicio, 'Séries sem interseção');
	const taxas = (s: Serie, id: string) =>
		s.a
			.slice(
				s.a.length - 1 + inicio - mes(s.m),
				s.a.length + fim - mes(s.m),
			)
			.map((n) => n / escala(id));
	const ipca = taxas(precos, '433'),
		nominal = taxas(retornos, id);
	fator(ipca);
	fator(nominal);
	return {
		inicio,
		fim,
		ipca,
		nominal,
		real: nominal.map((v, i) => (1 + v) / (1 + ipca[i]) - 1),
	};
}

export function prever(passado: number[], prazo: number) {
	const { janela, tetoMensal, tetoAcumulado, meiaVida } = parametros;
	exigir(
		passado.length >= janela &&
			Number.isInteger(prazo) &&
			prazo > 0 &&
			prazo <= janela,
		'Janela incompatível',
	);
	const fatia = passado.slice(-janela);
	const base = Math.log(fator(fatia)) / janela;
	const anos = Array.from(
		{ length: janela / 12 },
		(_, i) => Math.log(fator(fatia.slice(i * 12, i * 12 + 12))) / 12,
	);
	const centro = mediana(anos),
		mad = mediana(anos.map((a) => Math.abs(a - centro)));
	const recente = anos.at(-1)! - centro,
		previo = anos.at(-2)! - centro;
	const sinal =
		recente * previo > 0 ?
			Math.sign(recente) *
			Math.min(mad, Math.abs(recente), Math.abs(previo), tetoMensal)
		:	0;
	const [, , rho, ajuste] = treinar(passado, janela).perfil;
	const reverter = (k: number) => 2 ** (-k / meiaVida);
	const desvio = Array.from(
		{ length: prazo },
		(_, i) => sinal * reverter(i),
	).reduce((s, x) => s + x, 0);
	const constante = Math.expm1(prazo * base);
	const controle = Math.expm1(
		prazo * base + (ajuste * (1 - rho ** prazo)) / (1 - rho),
	);
	const regime = Math.expm1(
		prazo * base +
			Math.sign(desvio) * Math.min(Math.abs(desvio), tetoAcumulado),
	);
	return { constante, controle, regime, sinal };
}
export function comparar(precos: Serie, retornos: Serie, id: string) {
	const { inicio, fim, ipca, real, nominal } = alinhar(
		precos,
		retornos,
		id,
	);
	const { janela, prazos, pesoAdverso } = parametros;
	const metodos = ['constante', 'controle', 'regime'] as const;
	return prazos.map((prazo) => {
		type Medicao = {
			inflacao: number;
			juros: number;
			retorno: number;
		};
		const cortes: Array<
			Medicao & {
				origem: string;
				ate: string;
				erros: Record<string, Medicao>;
			}
		> = [];
		for (let i = janela; i + prazo <= real.length; i += prazo) {
			const p = prever(ipca.slice(0, i), prazo),
				j = prever(real.slice(0, i), prazo);
			const alvo = (x: number[]) => fator(x.slice(i, i + prazo)) - 1;
			const inflacao = alvo(ipca),
				juros = alvo(real),
				retorno = alvo(nominal);
			const erros = Object.fromEntries(
				metodos.map((k) => [
					k,
					{
						inflacao: p[k] - inflacao,
						juros: j[k] - juros,
						retorno: (1 + p[k]) * (1 + j[k]) - 1 - retorno,
					},
				]),
			);
			cortes.push({
				origem: dataMes(inicio + i - 1),
				ate: dataMes(inicio + i + prazo - 1),
				inflacao,
				juros,
				retorno,
				erros,
			});
		}
		const medidas =
			cortes.length ?
				Object.fromEntries(
					metodos.map((k) => [
						k,
						Object.fromEntries(
							(['inflacao', 'juros', 'retorno'] as const).map(
								(campo) => {
									const erros = cortes.map((c) => c.erros[k][campo]);
									const lado = campo === 'inflacao' ? -1 : 1;
									return [
										campo,
										{
											medidas: metricas(erros),
											perda: media(
												erros.map(
													(e) =>
														Math.abs(e) *
														(lado * e > 0 ? pesoAdverso : 1),
												),
											),
											inversoes: erros
												.slice(1)
												.filter((v, i) => v * erros[i] < 0).length,
										},
									];
								},
							),
						),
					]),
				)
			:	null;
		return {
			id,
			prazo,
			inicio: dataMes(inicio),
			fim: dataMes(fim),
			cortes,
			medidas,
		};
	});
}
