import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalogar, resumirTeste } from '../motor/catalogo.ts';
import { validarEntrega } from '../motor/pacote.ts';
import { selecionar, acertou } from '../motor/selecao.ts';
import { metricas } from '../motor/aprender.ts';
import {
	dataMes,
	mes,
	escala,
	razao,
	mediaNivel,
	media,
	soma,
} from '../motor/calculo.ts';
import { desempenho } from '../site/desempenho.ts';
import { origem } from '../site/origem.ts';
import { grupos, alinhar, comparar } from '../site/comparacao.ts';

const conjunto = catalogar(
	validarEntrega(readFileSync('dados/indicadores.json'), false),
	JSON.parse(readFileSync('dados/complementos.json', 'utf8')),
);
const { dados, catalogo, selecoes, arquivos } = conjunto;

test('A tolerância de 4% é relativa ao observado, inclusiva e independente da escala', () => {
	for (const x of [0.005, -0.005, 5, -5, 1e-9]) {
		for (const k of [0.96, 1, 1.04]) assert(acertou(x * k, x));
		for (const k of [0, 0.959999, 1.040001, -1])
			assert(!acertou(x * k, x));
	}
	assert(acertou(0, 0));
	assert(!acertou(1e-14, 0));
	assert.throws(() => acertou(NaN, 1));
	assert.throws(() => acertou(1, Infinity));
});

test('Desempenho v1 contém apenas a série solicitada ou todos os indicadores disponíveis no catálogo', () => {
	const ler = (nome: string) =>
		JSON.parse(JSON.stringify(arquivos.get(nome))).Machinelearning
			.desempenho;
	const geral = ler('api/v1/constantes.json');
	assert.deepEqual(
		Object.keys(geral.indices).sort(),
		Object.keys(dados).sort(),
	);
	for (const { id, serie } of catalogo) {
		if (!serie) continue;
		const bloco = ler(serie);
		const teste = selecoes[id].teste!;
		assert.deepEqual(bloco, {
			versao: 1,
			unidade: 'pp',
			tolerancia: 0.04,
			indices: { [id]: geral.indices[id] },
		});
		const d = bloco.indices[id];
		assert.equal(d.n, teste.cortes);
		assert.deepEqual(Object.keys(d), ['1', '12', 'n']);
		for (const e of teste.erros) {
			const prazo = d[e.prazo];
			assert.deepEqual(prazo, {
				acertos: e.acertos,
				aprovado: e.acertos === teste.cortes,
				mae: Number(
					(e.regra[0] * (mediaNivel(id) ? 1 : 100)).toFixed(6),
				),
				ganho:
					e.base[0] ?
						Number((1 - e.regra[0] / e.base[0]).toFixed(6))
					:	null,
			});
			assert(prazo.acertos >= 0 && prazo.acertos <= d.n);
		}
	}
});

test('Comparativos históricos usam o mesmo mês e a escala de cada série em todos os pontos', () => {
	const ids = new Set<string>();
	for (const { ids: lista } of grupos) {
		const grupo = alinhar(lista, dados)!;
		for (const n of [12, 36, 60, 120]) {
			for (const { id, curva } of comparar(grupo, n)) {
				ids.add(id);
				const { a, m } = dados[id];
				const inicio = a.length - (mes(m) - grupo.fim) - n;
				assert.equal(curva.length, n + 1);
				assert.equal(curva[0], 0);
				let log = 0;
				for (let i = 1; i <= n; i++) {
					log +=
						razao(id) ?
							Math.log(a[inicio + i - 1] / a[inicio + i - 2])
						:	Math.log1p(a[inicio + i - 1] / escala(id));
					assert.ok(Math.abs(curva[i] - Math.expm1(log)) < 1e-10, id);
				}
			}
		}
	}
	assert.deepEqual(
		ids,
		new Set(
			Object.keys(dados).filter((k) => !mediaNivel(k) && k !== 'ibc'),
		),
	);
});

test('O comparativo recua até o último mês comum e rejeita janelas incompletas', () => {
	const x = { m: '2026-01', a: Array(12).fill(100), t: 0 };
	const y = { m: '2026-02', a: [...x.a, 9999], t: 0 };
	const grupo = alinhar(['433', 'inpc', 'ausente'], {
		'433': x,
		inpc: y,
	})!;
	assert.equal(grupo.fim, mes(x.m));
	const linhas = comparar(grupo, 12);
	assert.deepEqual(linhas[0].curva, linhas[1].curva);
	assert.throws(() => comparar(grupo, 36), /cobertura comum/);
	assert.equal(alinhar(['433', 'inpc'], { '433': x }), null);
	assert.equal(
		alinhar(['433', 'inpc'], {
			'433': x,
			inpc: { ...y, m: '2026-03' },
		}),
		null,
	);
});

test('A projeção não interfere na observação nem na média verificável do IPCA', () => {
	const { pacote } = validarEntrega(
		readFileSync('dados/indicadores.json'),
		false,
	);
	const perfil = structuredClone(selecoes);
	const antes = origem(pacote, perfil).split(
		'<div><h3>Estimativa experimental',
	);
	assert.equal(antes.length, 2);
	perfil['433'].estimativas.find((e) => e.prazo === 1)!.valor += 0.01;
	const depois = origem(pacote, perfil).split(
		'<div><h3>Estimativa experimental',
	);
	assert.equal(antes[0], depois[0]);
	assert.notEqual(antes[1], depois[1]);
	pacote.d['433'].j[12][2] = 1;
	assert.throws(
		() => origem(pacote, perfil),
		/Média do IPCA incompatível/,
	);
});

test('Cada recomendação aponta para a melhor opção apta e confere com o JSON servido', () => {
	for (const { id, serie } of catalogo) {
		const s = selecoes[id];
		if (!serie) {
			assert.equal(s, undefined);
			continue;
		}
		const { versao, unidade, escolha, referencia, estimativas } = s;
		assert.deepEqual(
			JSON.parse(JSON.stringify(arquivos.get(serie))).Machinelearning
				.selecao,
			{ versao, unidade, escolha, referencia, estimativas },
		);
		assert.equal(s.comparacao.length, 12);
		assert.equal(s.unidade, mediaNivel(id) ? '%' : 'fração');
		assert.equal(
			s.especialista,
			['195', '4390', '4391', 'tr'].includes(id) ? 'recente'
			: ['ibov', 'idiv', 'sp500', 'ifix'].includes(id) ? 'atenuado'
			: 'sazonal',
		);
		const escolhido = s.comparacao
			.filter((c) => c.apto)
			.sort((a, b) => a.escore - b.escore)[0];
		assert.deepEqual(s.escolha, {
			modelo: escolhido.modelo,
			janela: escolhido.janela,
		});
		const base = s.comparacao.find(
			(c) => c.modelo === 'referencia' && c.apto,
		)!;
		if (escolhido.modelo !== 'referencia')
			assert(escolhido.mae.every((v, i) => v < base.mae[i]));
		assert(
			s.estimativas.every(
				(e) => Number.isFinite(e.valor) && Number.isFinite(e.base),
			),
		);
		const teste = s.teste!;
		assert.equal(teste.cortes, 24);
		assert.equal(mes(teste.fim) + 12, mes(dados[id].m));
		for (const e of teste.erros)
			assert.equal(e.menor + e.igual + e.maior, teste.cortes);
	}
});

test('Reproduzir o teste com prefixos sem acesso aos meses futuros, inclusive na janela longa e na PNAD', () => {
	for (const id of ['195', 'igpm', 'pnad']) {
		const { a, m } = dados[id],
			taxas = a.map((v) => v / escala(id));
		const teste = selecoes[id].teste!;
		const historico = Array.from({ length: teste.cortes }, (_, k) => {
			const i = a.length - 12 - teste.cortes + 1 + k;
			const origem = dataMes(mes(m) - a.length + i);
			const decisao = selecionar(id, taxas.slice(0, i), origem);
			if (!k) assert.equal(origem, teste.inicio);
			return decisao.estimativas.map((e) => {
				const futuro = taxas.slice(i, i + e.prazo);
				const observado =
					id === 'pnad' ?
						media(futuro.map((v) => 100 * v))
					:	Math.expm1(soma(futuro.map(Math.log1p)));
				return {
					acerto:
						observado === 0 ?
							e.valor === 0
						:	Math.abs(e.valor / observado - 1) <= 0.04,
					base: e.base - observado,
					regra: e.valor - observado,
				};
			});
		});
		teste.erros.forEach((e, p) => {
			assert.equal(
				e.acertos,
				historico.filter((c) => c[p].acerto).length,
			);
			assert.deepEqual(
				e.regra,
				metricas(historico.map((c) => c[p].regra)),
			);
			assert.deepEqual(
				e.base,
				metricas(historico.map((c) => c[p].base)),
			);
		});
	}
});

test('Sem ganho ou amostra suficiente a referência prevalece e não se inventa um teste', () => {
	const curto = selecionar('433', Array(80).fill(0), '2026-11');
	assert.equal(curto.teste, null);
	assert.equal(resumirTeste(curto), null);
	assert.deepEqual(curto.comparacao, []);
	assert.deepEqual(curto.escolha, {
		modelo: 'referencia',
		janela: 12,
	});
	const zero = selecionar('ibov', Array(120).fill(0), '2026-11');
	assert.deepEqual(zero.escolha, curto.escolha);
	assert.deepEqual(resumirTeste(zero), {
		n: 24,
		1: { mae: 0, ganho: null, acertos: 24, aprovado: true },
		12: { mae: 0, ganho: null, acertos: 24, aprovado: true },
	});
	assert(zero.teste!.erros.every((e) => e.igual === 24));
	assert(zero.comparacao.every((c) => c.escore === 0));
	assert.throws(() =>
		selecionar('pnad', Array(120).fill(-0.01), '2026-11'),
	);
});

test('Relatório estático contabiliza inclusive empates e perdas e aponta para o JSON de cada série', () => {
	const html = desempenho(conjunto);
	for (const c of catalogo)
		if (c.serie) assert(html.includes('href="' + c.serie + '"'));
	for (const p of [0, 1]) {
		const erros = Object.values(selecoes).map(
			(s) => s.teste!.erros[p],
		);
		const n = erros.filter((e) => e.regra[0] < e.base[0]).length;
		const k = erros.filter((e) => e.regra[0] > e.base[0]).length;
		assert(
			html.includes(
				`Melhora em ${n} · Empate em ${erros.length - n - k} · Piora em ${k}`,
			),
		);
	}
});
