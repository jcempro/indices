import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalogar } from '../motor/catalogo.ts';
import { treinar } from '../motor/aprender.ts';
import { validarEntrega } from '../motor/pacote.ts';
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
const { catalogo, arquivos, dados } = catalogar(entrega, {
	...extras,
	v: 1,
});

test('Cada código identifica a série, o provedor e somente o aprendizado efetivamente gerado', () => {
	assert.equal(new Set(catalogo.map((c) => c.id)).size, 17);
	assert.equal(arquivos.size, 1 + 2 * Object.keys(dados).length);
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
		} else assert.equal(c.fonte, cfg.provedores.cvm);
		assert.deepEqual(arquivos.get(c.serie!), {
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
			assert.equal(c.perfil, 'api/v1/aprendizado/' + c.id + '.json');
			const perfil = arquivos.get(c.perfil!) as {
				vence: number;
				janelas: (typeof entrega.auditoria)[string];
			};
			assert.equal(perfil.vence, x.t + cfg.validadeMs);
			if (!series[c.id])
				assert.deepEqual(perfil.janelas, entrega.auditoria[c.id]);
			else {
				assert.deepEqual(
					Object.keys(perfil.janelas).map(Number),
					cfg.janelas,
				);
				for (const j of Object.values(perfil.janelas)) {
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

test('PNAD compara médias em pontos percentuais e IBC-Br usa variações consecutivas', () => {
	const niveis = [...Array(12).fill(0.05), ...Array(12).fill(0.07)];
	const resultado = treinar(niveis, 12, true);
	assert.equal(resultado.cortes, 1);
	assert.equal(resultado.aprovado, false);
	for (const { base } of resultado.erros)
		assert(Math.abs(base[3] + 2) < 1e-10);
	assert.throws(() => treinar([...niveis, -0.01], 12, true));
	for (const id of ['pnad', 'ibc']) {
		const perfil = arquivos.get(
			'api/v1/aprendizado/' + id + '.json',
		) as {
			controle: string;
			metodo: { unidade: string };
			janelas: (typeof entrega.auditoria)[string];
		};
		const a = dados[id].a.map((v) => v / escala(id));
		const taxas =
			id === 'ibc' ? a.slice(1).map((v, i) => v / a[i] - 1) : a;
		assert.equal(perfil.controle, extras.h);
		assert.equal(
			perfil.metodo.unidade,
			id === 'ibc' ? 'fração' : 'pontos percentuais',
		);
		assert.deepEqual(
			perfil.janelas[120],
			treinar(taxas, 120, id === 'pnad'),
		);
	}
});

test('Duas matrizes compactas com janelas completas, calendários e estatísticas independentes', () => {
	const matrizes = modelos(pacote, pacote.d[433].m, series);
	for (const [nome, m] of Object.entries(matrizes)) {
		const n = nome === 'mensal' ? 120 : 10;
		assert.equal(m.datas.length, n);
		assert.equal(Object.keys(m.indicadores).length, 17);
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
