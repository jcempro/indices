import { exigir, mes } from './calculo.ts';
// Contrato de src/indices/tr.ts em 45447ad. Meses de início, incluindo o atual.
const arredondar = (n: number) => Number(n.toFixed(2));
export function trAnterior(
	linhas: { data: string; valor: string }[],
	fim: number,
) {
	exigir(Array.isArray(linhas), 'Resposta inválida');
	const grupos = Array.from({ length: 12 }, () => [] as number[]);
	let anterior = 0;
	for (const { data, valor } of linhas) {
		exigir(
			/^\d{2}\/\d{2}\/\d{4}$/.test(data) &&
				/^\d+(\.\d+)?$/.test(valor),
			'Linha inválida',
		);
		const i = mes(data.slice(6) + '-' + data.slice(3, 5)) - fim + 11;
		const dia = Number(data.slice(0, 2));
		const ordem = i * 32 + dia;
		exigir(
			i >= 0 &&
				i < 12 &&
				dia >= 1 &&
				dia <= 31 &&
				ordem >= anterior &&
				Number(valor) < 100,
			'Ordem TR',
		);
		anterior = ordem;
		grupos[i].push(arredondar(Number(valor)));
	}
	let fator = 1;
	for (const [i, valores] of grupos.entries()) {
		exigir(
			valores.length >= (i === 11 ? 1 : 28),
			'Período TR insuficiente',
		);
		const media = arredondar(
			valores.reduce((x, y) => x + y, 0) / valores.length,
		);
		fator *= 1 + media / 100;
	}
	return arredondar((fator - 1) * 100);
}
