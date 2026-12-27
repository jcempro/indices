import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { validarEntrega } from '../motor/pacote.ts';
import { catalogar } from '../motor/catalogo.ts';
import {
	lerFocus,
	validarExtras,
	urlFocus,
} from '../motor/complementos.ts';
import {
	mes,
	escala,
	media,
	mediaNivel,
	razao,
} from '../motor/calculo.ts';
import { agregar } from '../motor/modelos.ts';
import {
	preparar,
	projetar,
	simularPainel,
	estrategias,
} from '../motor/cruzamento.ts';
import perfis from '../config/pilotos.json' with { type: 'json' };
import parametros from '../config/cruzamento.json' with { type: 'json' };

const entrega = validarEntrega(
	readFileSync('dados/indicadores.json'),
	false,
);
const extras = JSON.parse(
	readFileSync('dados/complementos.json', 'utf8'),
);
validarExtras(extras, Date.now(), true);
const { dados, arquivos, selecoes } = catalogar(entrega, extras);
const base = preparar(dados);
test('Focus usa o último levantamento, rejeita lacunas e não capitaliza expectativas', () => {
	const i = mes('2026-10');
	const r = [
		{ Data: '2026-10-05', Mediana: 5 },
		{ Data: '2026-10-30', Mediana: 4.5012 },
		{ Data: '2026-11-30', Mediana: 4.3 },
	];
	const url = new URL(urlFocus(i, i + 1));
	assert.match(
		url.searchParams.get('$filter')!,
		/Indicador eq 'IPCA' and Suavizada eq 'N' and baseCalculo eq 0.*2026-12-01/,
	);
	assert.deepEqual(
		lerFocus(r, i, i + 1).map((x) => x.valor),
		['4.5012', '4.3'],
	);
	assert.throws(() => lerFocus(r.slice(-1), i, i + 1));
	assert.throws(() => lerFocus([...r, r[2]], i, i + 1));
	assert.throws(() => lerFocus(r.slice(0, 1), i, i));
	for (const id of ['focus', 'difusao']) {
		const v = dados[id].a.slice(-12).map((x) => x / escala(id));
		assert.equal(agregar(id, v), media(v));
		assert.equal(selecoes[id].unidade, '%');
	}
});
test('PTAX e IC-Br comparam níveis, com 120 ou mais variações disponíveis', () => {
	for (const id of ['ptax', 'icbr', 'agro', 'metal', 'energia']) {
		const a = dados[id].a;
		assert(razao(id) && a.length >= 121);
		assert.equal(
			agregar(id, a.slice(-13)),
			a.at(-1)! / a.at(-13)! - 1,
		);
		assert.equal(
			base[id].taxas.at(-1),
			a.at(-1)! / escala(id) / (a.at(-2)! / escala(id)) - 1,
		);
	}
});
test('Painel respeita defasagem, alinhamento de calendários e treino sem o futuro', () => {
	const id = '433',
		i = base[id].x.length - 24;
	const copia = structuredClone(base);
	for (const k of Object.keys(copia)) {
		const x = copia[k],
			lim =
				base[id].inicio +
				i -
				x.inicio -
				(k === id ? 0 : parametros.atraso);
		x.x.fill(123, lim);
	}
	for (const h of [1, 12])
		for (const k of estrategias.slice(1))
			assert.equal(
				projetar(base, id, i, h, k),
				projetar(copia, id, i, h, k),
			);
	const teste = simularPainel(base, id);
	assert.equal(teste.origens.recente.length, 11);
	for (const [g, p] of [
		['mensal', 0],
		['anual', 1],
	] as const) {
		assert.equal(
			teste.resultados[g].producao.mae,
			selecoes[id].teste!.erros[p].regra[0] * 100,
		);
		assert.equal(teste.origens[g].length, 24);
	}
	const alvo = copia.focus;
	alvo.x.fill(0);
	assert.notEqual(
		projetar(copia, id, i, 1, 'expectativas'),
		projetar(base, id, i, 1, 'expectativas'),
	);
});
test('Pilotos ficam separados da seleção e preservam o placar da edição de pesquisa', () => {
	for (const [id, lista] of Object.entries(perfis.perfis)) {
		const v = JSON.parse(
			JSON.stringify(arquivos.get('api/v1/series/' + id + '.json')),
		).Machinelearning;
		assert.equal(v.piloto.emValidacao, true);
		assert.deepEqual(v.selecao.estimativas, selecoes[id].estimativas);
		const p = lista[0];
		assert.equal(
			v.piloto.estimativas[0].valor,
			projetar(base, id, base[id].x.length, p.prazo, p.metodo),
		);
		assert.equal(mediaNivel(id), v.selecao.unidade === '%');
		if (
			perfis.controles[0] === entrega.pacote.h &&
			perfis.controles[1] === extras.h
		) {
			const t = simularPainel(base, id);
			assert.equal(t.piloto[p.prazo as 1 | 12], p.metodo);
			const m =
				t.resultados[p.prazo === 1 ? 'mensal' : 'anual'][p.metodo];
			assert.equal(p.teste.mae, +m.mae.toFixed(6));
			assert.equal(p.teste.acertos, m.acertos);
		}
	}
});
