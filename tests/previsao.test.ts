import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validarEntrega } from '../motor/pacote.ts';
import { catalogar } from '../motor/catalogo.ts';
import { medir, simular } from '../motor/previsao.ts';
import { mes } from '../motor/calculo.ts';
import cfg from '../config/previsao.json' with { type: 'json' };

const { dados, selecoes } = catalogar(
	validarEntrega(readFileSync('dados/indicadores.json'), false),
	JSON.parse(readFileSync('dados/complementos.json', 'utf8')),
);

test('O experimento reproduz o controle mensal e anual no IPCA, PNAD e IBC-Br', () => {
	for (const id of ['433', 'pnad', 'ibc']) {
		const { mensal, anual, recente } = simular(id, dados[id]);
		assert.equal(mensal.length, cfg.origens);
		assert.equal(anual.length, cfg.origens);
		assert.equal(recente.length, cfg.adicionaisMensais);
		assert.equal(mes(recente[0].data), mes(mensal.at(-1)!.data) + 1);
		const teste = selecoes[id].teste!;
		for (const recorte of [mensal, anual]) {
			assert.equal(recorte[0].data, teste.inicio);
			assert.equal(recorte.at(-1)!.data, teste.fim);
			const medidas = medir(id, recorte);
			const registro = teste.erros[recorte === mensal ? 0 : 1];
			assert.equal(
				medidas.metrica.producao.acertos,
				registro.acertos,
			);
			assert.equal(
				medidas.metrica.producao.mae,
				registro.regra[0] * (id === 'pnad' ? 1 : 100),
			);
			assert.equal(
				medidas.metrica.referencia.mae,
				registro.base[0] * (id === 'pnad' ? 1 : 100),
			);
			assert.equal(medidas.intervalos, cfg.origens);
		}
	}
});

test('Alterar o futuro muda alvos sem alterar seleção, previsões ou faixas já emitidas', () => {
	const base = { m: '2026-11', a: Array(120).fill(0), t: 0 };
	const antes = simular('433', base);
	const depois = simular('433', {
		...base,
		a: [...base.a.slice(0, -12), ...Array(12).fill(300)],
	});
	for (const grupo of ['mensal', 'anual'] as const) {
		const decisoes = (r: typeof antes) =>
			r[grupo].map(({ observado, ...termos }) => termos);
		assert.deepEqual(decisoes(antes), decisoes(depois));
		assert.notEqual(
			antes[grupo].at(-1)!.observado,
			depois[grupo].at(-1)!.observado,
		);
		for (const ponto of antes[grupo])
			assert(Object.values(ponto.previsoes).every((v) => v === 0));
	}
});
