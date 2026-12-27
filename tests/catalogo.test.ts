import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalogar } from '../motor/catalogo.ts';
import { treinar } from '../motor/aprender.ts';
import { gerar, preservar, validarEntrega } from '../motor/pacote.ts';
import { validarExtras } from '../motor/complementos.ts';
import { modelos } from '../motor/modelos.ts';
import { escala } from '../motor/calculo.ts';
import cfg from '../config/indicadores.json' with { type: 'json' };
import extras from '../dados/complementos.json' with { type: 'json' };

const entrega = validarEntrega(
	readFileSync('dados/indicadores.json'),
	false,
);
const { pacote } = entrega;
const series = validarExtras({ ...extras, v: 1 }, Date.now(), true);
const { catalogo, arquivos, dados, diagnosticos } = catalogar(
	entrega,
	{
		...extras,
		v: 1,
	},
);

test('Cada código identifica a série, o provedor e somente o aprendizado efetivamente gerado', () => {
	assert.equal(new Set(catalogo.map((c) => c.id)).size, 28);
	assert.equal(arquivos.size, 1 + Object.keys(dados).length);
	for (const c of catalogo) {
		const x = dados[c.id];
		assert.equal(c.disponivel, !!x);
		assert.equal(c.aprendizado, c.disponivel);
		if (!x) {
			assert.equal(c.id, 'ifix');
			assert.match(
				c.documentacao!,
				/^https:\/\/www\.b3\.com\.br\/.*ifix/,
			);
			assert.deepEqual(
				[c.serie, c.fonte, c.perfil, c.m, c.t, c.canal],
				[null, null, null, null, null, null],
			);
			continue;
		}
		assert(c.produtor);
		assert.equal(c.serie, 'api/v1/series/' + c.id + '.json');
		const url = new URL(c.fonte!);
		assert.equal(url.protocol, 'https:');
		if (c.sgs) {
			assert.equal(url.hostname, 'api.bcb.gov.br');
			assert(url.pathname.endsWith('sgs.' + c.sgs + '/dados'));
			assert.equal(
				url.searchParams.get('dataFinal'),
				'01/' + x.m.slice(5) + '/' + x.m.slice(0, 4),
			);
		} else if (c.id === 'focus')
			assert.equal(url.hostname, 'olinda.bcb.gov.br');
		else assert.equal(c.fonte, cfg.provedores.cvm);
		const { Machinelearning: perfil, ...historico } = JSON.parse(
			JSON.stringify(arquivos.get(c.serie!)),
		) as {
			Machinelearning: { vence: number };
		};
		assert.deepEqual(historico, {
			versao: 1,
			id: c.id,
			origem: c.origem,
			escala: escala(c.id),
			m: x.m,
			t: x.t,
			a: x.a,
			controle: series[c.id] ? extras.h : pacote.h,
		});
		assert.equal(c.m, x.m);
		assert.equal(c.t, x.t);
		if (c.aprendizado) {
			assert.equal(c.perfil, c.serie + '#/Machinelearning');
			assert.deepEqual(Object.keys(perfil).sort(), [
				'desempenho',
				...(['ptax', 'pnad', 'ibc', 'sp500'].includes(c.id) ?
					['piloto']
				:	[]),
				'selecao',
				'vence',
			]);
			assert(!arquivos.has('api/v1/aprendizado/' + c.id + '.json'));
			assert.equal(perfil.vence, x.t + cfg.validadeMs);
			if (!series[c.id])
				assert.deepEqual(diagnosticos[c.id], entrega.auditoria[c.id]);
			else {
				assert.deepEqual(
					Object.keys(diagnosticos[c.id]).map(Number),
					cfg.janelas,
				);
				for (const j of Object.values(diagnosticos[c.id])) {
					assert(j.cortes >= cfg.treino.minCortes);
					assert(j.perfil.every(Number.isFinite));
					assert.deepEqual(
						j.erros.map((e) => e.prazo),
						[1, 12],
					);
					if (!j.aprovado) assert.equal(j.perfil[3], 0);
				}
			}
		} else assert.equal(c.perfil, null);
	}
});

test('IFIX sintético em memória completa as matrizes e treina sem alterar as demais séries', () => {
	const { m, t } = pacote.d[433];
	const a = Array.from(
		{ length: 120 },
		(_, i) => ((i * 37) % 701) - 350,
	);
	const base = { ...pacote, b: { ...pacote.b, ifix: { m, t, a } } };
	const novo = validarEntrega(
		Buffer.from(
			JSON.stringify(gerar(base, Date.now(), false).pacote),
		),
		false,
	);
	preservar(pacote, novo.pacote);
	assert.throws(() => preservar(novo.pacote, pacote), /ifix/);
	const simulado = catalogar(novo, { ...extras, v: 1 });
	assert.equal(
		simulado.catalogo.filter((c) => c.aprendizado).length,
		28,
	);
	for (const [id, x] of Object.entries(dados)) {
		assert.deepEqual(simulado.dados[id], x);
	}
	const { controle, Machinelearning: perfil } = simulado.arquivos.get(
		'api/v1/series/ifix.json',
	) as {
		controle: string;
		Machinelearning: { desempenho: { indices: object } };
	};
	assert.equal(controle, novo.pacote.h);
	assert.deepEqual(Object.keys(perfil.desempenho.indices), ['ifix']);
	assert.deepEqual(
		Object.keys(simulado.diagnosticos.ifix).map(Number),
		[12, 36, 60, 120],
	);
	const taxas = a.map((v) => v / 10000);
	for (const n of cfg.janelas) {
		const j = simulado.diagnosticos.ifix[n];
		assert.deepEqual(j, treinar(taxas, n));
		assert.deepEqual(j.perfil, novo.pacote.o.ifix[n]);
		assert.deepEqual(
			j.erros.map((e) => e.prazo),
			[1, 12],
		);
	}
	const { mensal, anual } = modelos(novo.pacote, m, series);
	assert.deepEqual(mensal.indicadores.ifix.serie, a);
	const anos = Array.from({ length: 10 }, (_, i) => {
		const fator = taxas
			.slice(12 * i, 12 * (i + 1))
			.reduce((f, x) => f * (1 + x), 1);
		return Math.round((fator - 1) * 1e12);
	});
	assert.deepEqual(anual.indicadores.ifix.serie, anos);
	for (const matriz of [mensal, anual]) {
		const n = matriz.datas.length;
		for (const { id } of simulado.catalogo)
			assert.equal(matriz.indicadores[id].serie?.length, n);
		for (const k of [n / 2, n]) {
			const resumo = matriz.indicadores.ifix.estatisticas![k];
			assert.equal(resumo.length, 6);
			assert(resumo.every(Number.isFinite));
		}
	}
	const parcial = {
		...base,
		b: { ...base.b, ifix: { m, t, a: a.slice(1) } },
	};
	for (const matriz of Object.values(modelos(parcial, m, series))) {
		assert.deepEqual(matriz.indicadores.ifix, {
			estado: 'insuficiente',
			serie: null,
			estatisticas: null,
		});
	}
});

test('PNAD compara médias em pontos percentuais e IBC-Br usa variações consecutivas', () => {
	const niveis = [...Array(12).fill(0.05), ...Array(12).fill(0.07)];
	const resultado = treinar(niveis, 12, true);
	assert.equal(resultado.cortes, 1);
	assert.equal(resultado.aprovado, false);
	for (const { base } of resultado.erros)
		assert(Math.abs(base[3] + 2) < 1e-10);
	assert.throws(() => treinar([...niveis, -0.01], 12, true));
	for (const id of ['pnad', 'ibc']) {
		const { controle, Machinelearning: perfil } = arquivos.get(
			'api/v1/series/' + id + '.json',
		) as {
			controle: string;
			Machinelearning: {
				selecao: { unidade: string };
			};
		};
		const a = dados[id].a.map((v) => v / escala(id));
		const taxas =
			id === 'ibc' ? a.slice(1).map((v, i) => v / a[i] - 1) : a;
		assert.equal(controle, extras.h);
		assert.equal(
			perfil.selecao.unidade,
			id === 'ibc' ? 'fração' : '%',
		);
		assert.deepEqual(
			diagnosticos[id][120],
			treinar(taxas, 120, id === 'pnad'),
		);
	}
});

test('Duas matrizes compactas com janelas completas, calendários e estatísticas independentes', () => {
	const matrizes = modelos(pacote, pacote.d[433].m, series);
	for (const [nome, m] of Object.entries(matrizes)) {
		const n = nome === 'mensal' ? 120 : 10;
		assert.equal(m.datas.length, n);
		assert.equal(Object.keys(m.indicadores).length, 28);
		for (const c of catalogo) {
			const x = m.indicadores[c.id];
			if (!c.disponivel) {
				assert.equal(x.serie, null);
				assert.equal(x.estatisticas, null);
				continue;
			}
			assert.equal(x.serie?.length, n);
			assert(x.serie!.every(Number.isSafeInteger));
			assert.equal(
				(x.datas ?? m.datas).at(-1),
				c.m! < m.datas.at(-1)! ? c.m : m.datas.at(-1),
			);
			for (const janela of [n / 2, n]) {
				const resumo = x.estatisticas![janela];
				assert.equal(resumo.length, 6);
				assert(resumo.every(Number.isFinite));
			}
		}
	}
});
