import { razao, mediaNivel } from '../motor/calculo.ts';
import { grupos, alinhar, comparar } from './comparacao.ts';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import cfg from '../config/indicadores.json' with { type: 'json' };
import { resumo, escala, mes, dataMes } from '../motor/calculo.ts';
import type { Serie } from '../motor/pacote.ts';

const tema = document.querySelector<HTMLButtonElement>('#tema')!;
function aplicar(claro: boolean) {
	document.documentElement.classList.toggle('claro', claro);
	tema.textContent = claro ? '☾' : '☼';
	tema.setAttribute(
		'aria-label',
		claro ? 'Usar tema escuro' : 'Usar tema claro',
	);
}
tema.hidden = false;
try {
	aplicar(localStorage.getItem('tema-indices') === 'claro');
} catch {}
tema.onclick = () => {
	const claro = !document.documentElement.classList.contains('claro');
	aplicar(claro);
	try {
		localStorage.setItem('tema-indices', claro ? 'claro' : 'escuro');
	} catch {}
};
const pct = (n: number) =>
	n.toLocaleString('pt-BR', {
		style: 'percent',
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
const nomes: Record<string, string> = {
	...cfg.sgs,
	...cfg.bolsas,
	...cfg.adicionais,
};

type Dados = Record<string, Serie>;
function Laboratorio({ dados }: { dados: Dados }) {
	const [id, selecionar] = useState('433'),
		[n, periodo] = useState(12),
		[categoria, trocar] = useState(-1);
	const opcoes = grupos.map((g) => alinhar(g.ids, dados));
	const grupo = opcoes[categoria];
	const limite =
		grupo?.meses ?? dados[id].a.length - (razao(id) ? 1 : 0);
	const janela = n <= limite ? n : 12;
	return (
		<article>
			<div
				class="modos"
				role="group"
				aria-label="Explorar ou comparar séries"
			>
				<button aria-pressed={!grupo} onClick={() => trocar(-1)}>
					Individual
				</button>
				{grupos.map(
					({ nome }, i) =>
						opcoes[i] && (
							<button
								key={nome}
								aria-pressed={categoria === i}
								onClick={() => trocar(i)}
							>
								{nome}
							</button>
						),
				)}
			</div>
			<div class="controles">
				{grupo ?
					<h3>
						Comparar{' '}
						{grupos[categoria].nome.toLocaleLowerCase('pt-BR')}
					</h3>
				:	<label>
						Explorar indicador
						<select
							value={id}
							onChange={(e) => {
								selecionar(e.currentTarget.value);
								periodo(12);
							}}
						>
							{Object.keys(dados).map((k) => (
								<option value={k}>{nomes[k]}</option>
							))}
						</select>
					</label>
				}
				<div
					class="periodos"
					role="group"
					aria-label="Período do gráfico"
				>
					{cfg.janelas
						.filter((k) => k <= limite)
						.map((k) => (
							<button
								key={k}
								aria-label={k + ' meses'}
								aria-pressed={k === janela}
								onClick={() => periodo(k)}
							>
								{k} m
							</button>
						))}
				</div>
			</div>
			{grupo ?
				<Comparativo
					key={[categoria, janela, grupo.fim].join('-')}
					grupo={grupo}
					n={janela}
					nota={grupos[categoria].nota}
				/>
			:	<Individual id={id} dados={dados} n={janela} />}
		</article>
	);
}
function Individual({
	dados,
	id,
	n,
}: {
	dados: Dados;
	id: string;
	n: number;
}) {
	const x = dados[id],
		nivel = mediaNivel(id),
		brutos = x.a
			.slice(razao(id) ? -n - 1 : -n)
			.map((v) => v / escala(id));
	const valores =
		razao(id) ?
			brutos.slice(1).map((v, i) => v / brutos[i] - 1)
		:	brutos;
	const [mensal, anual, media, mediana] = resumo(valores);
	let produto = 1;
	const curva =
		nivel ? valores : (
			[0, ...valores.map((v) => (produto *= 1 + v) - 1)]
		);
	const min = Math.min(...curva),
		max = Math.max(...curva);
	const y = (v: number) => 174 - (164 * (v - min)) / (max - min || 1);
	const linha = curva
		.map((v, i) => (i * 1000) / (curva.length - 1) + ',' + y(v))
		.join(' ');
	return (
		<>
			{razao(id) && (
				<p>
					{id === 'ptax' ?
						'Média de venda em ' + x.m + ' · R$ '
					:	'Nível em ' + x.m + ' · '}
					{brutos
						.at(-1)!
						.toLocaleString('pt-BR', {
							minimumFractionDigits: id === 'ptax' ? 4 : 2,
							maximumFractionDigits: 5,
						})}
					{id === 'ptax' ? ' por dólar' : ''}
				</p>
			)}
			{id === 'focus' && (
				<p>
					Mediana das expectativas para os próximos 12 meses. A curva
					acompanha a pesquisa de mercado.
				</p>
			)}
			{id === 'difusao' && (
				<p>Parcela dos subitens do IPCA que subiram em cada mês.</p>
			)}
			<div aria-live="polite" class="numeros">
				{(nivel ?
					[
						['Última', valores.at(-1)],
						['Média', media],
						['Mediana', mediana],
						['Mínima', min],
						['Máxima', max],
					]
				:	[
						['Acumulado', produto - 1],
						['Equiv. mensal', mensal],
						['Equiv. anual', anual],
						['Média mensal', media],
						['Mediana', mediana],
					]
				).map(([k, v]) => (
					<div>
						<small>{k}</small>
						<b>{pct(Number(v))}</b>
					</div>
				))}
			</div>
			<svg
				class="grafico"
				role="img"
				aria-label={
					(nivel ? 'Taxa observada de ' : 'Evolução acumulada de ') +
					nomes[id] +
					' em ' +
					n +
					' meses, de ' +
					pct(min) +
					' a ' +
					pct(max)
				}
				viewBox="0 0 1000 184"
				preserveAspectRatio="none"
			>
				<defs>
					<linearGradient id="fundo" x2="0" y2="1">
						<stop stop-color="currentColor" stop-opacity=".25" />
						<stop
							offset="1"
							stop-color="currentColor"
							stop-opacity=".01"
						/>
					</linearGradient>
				</defs>
				{[10, 51, 92, 133, 174].map((h) => (
					<path
						d={'M0 ' + h + 'H1000'}
						stroke="var(--rule)"
						stroke-dasharray="4 6"
					/>
				))}
				<polygon
					points={'0,184 ' + linha + ' 1000,184'}
					fill="url(#fundo)"
				/>
				<polyline
					points={linha}
					stroke="currentColor"
					stroke-width="3"
					vector-effect="non-scaling-stroke"
					fill="none"
				/>
			</svg>
			<div class="eixo">
				<span>{dataMes(mes(x.m) - n + 1)}</span>
				<span>{nivel ? 'Taxa observada' : 'Variação acumulada'}</span>
				<span>{x.m}</span>
			</div>
		</>
	);
}

const tracos = ['', '9 4', '3 3', '12 4 3 4', '6 3', '2 4', '14 5'];
function Comparativo({
	grupo,
	n,
	nota,
}: {
	grupo: NonNullable<ReturnType<typeof alinhar>>;
	n: number;
	nota: string;
}) {
	const [passo, mover] = useState(n),
		[destaque, marcar] = useState('');
	const linhas = comparar(grupo, n);
	const valores = linhas.flatMap((l) => l.curva);
	const min = Math.min(...valores),
		max = Math.max(...valores);
	const y = (v: number) => 12 + (206 * (max - v)) / (max - min || 1);
	const data = (i: number) => dataMes(grupo.fim - n + i);
	const dataAtual = data(passo);
	const x = (i: number) => (1000 * i) / n;
	const ordem = [...linhas].sort(
		(a, b) => Number(a.id === destaque) - Number(b.id === destaque),
	);
	return (
		<div class="comparativo">
			<p>{nota}</p>
			<p>
				Variação acumulada desde o início de {data(1)}, com base em
				0%. Selecione uma série para destacar sua curva ou selecione
				novamente para ver todas.
			</p>
			<div
				class="legenda"
				role="group"
				aria-label="Destacar uma série"
			>
				{linhas.map(({ id, curva }, i) => (
					<button
						key={id}
						aria-pressed={destaque === id}
						onClick={() => marcar(destaque === id ? '' : id)}
					>
						<svg width="26" height="8" aria-hidden="true">
							<path
								d="M0 4H26"
								stroke={'var(--cor' + i + ')'}
								stroke-width="3"
								stroke-dasharray={tracos[i]}
							/>
						</svg>
						{nomes[id]} <strong>{pct(curva[passo])}</strong>
					</button>
				))}
			</div>
			<div class="plot">
				<div class="escala" aria-hidden="true">
					{[max, (max + min) / 2, min].map((v) => (
						<span>{pct(v)}</span>
					))}
				</div>
				<svg
					class="grafico"
					role="img"
					aria-label={
						'Variação acumulada de ' +
						data(1) +
						' a ' +
						data(n) +
						' entre ' +
						pct(min) +
						' e ' +
						pct(max)
					}
					viewBox="0 0 1000 230"
					preserveAspectRatio="none"
					onPointerMove={(e) => {
						if (e.pointerType === 'mouse') {
							const box = e.currentTarget.getBoundingClientRect();
							mover(
								Math.max(
									0,
									Math.min(
										n,
										Math.round(
											(n * (e.clientX - box.left)) / box.width,
										),
									),
								),
							);
						}
					}}
				>
					{[12, 115, 218].map((h) => (
						<path
							d={'M0 ' + h + 'H1000'}
							stroke="var(--rule)"
							stroke-dasharray="5 5"
						/>
					))}
					<path
						d={'M0 ' + y(0) + 'H1000'}
						stroke="var(--sub)"
						opacity=".7"
					/>
					{ordem.map(({ id, curva }) => {
						const i = linhas.findIndex((l) => l.id === id);
						return (
							<polyline
								key={id}
								points={curva
									.map((v, k) => x(k) + ',' + y(v))
									.join(' ')}
								fill="none"
								stroke={'var(--cor' + i + ')'}
								stroke-linejoin="round"
								stroke-width={id === destaque ? 4 : 2.5}
								stroke-dasharray={tracos[i]}
								opacity={destaque && destaque !== id ? 0.18 : 1}
								vector-effect="non-scaling-stroke"
							/>
						);
					})}
					<path
						d={'M' + x(passo) + ' 0V230'}
						stroke="var(--ink)"
						vector-effect="non-scaling-stroke"
						stroke-width="2"
						opacity=".7"
					/>
				</svg>
				<input
					type="range"
					aria-label="Mês do comparativo"
					aria-valuetext={passo ? dataAtual : 'Base inicial'}
					min="0"
					max={n}
					value={passo}
					onInput={(e) => mover(Number(e.currentTarget.value))}
				/>
			</div>
			<div class="eixo">
				<span>Base</span>
				<strong>{passo ? 'Até ' + dataAtual : 'Base inicial'}</strong>
				<span>{data(n)}</span>
			</div>
			<span class="leitor" aria-live="polite">
				{dataAtual +
					' ' +
					linhas
						.map((l) => nomes[l.id] + ' ' + pct(l.curva[passo]))
						.join(', ')}
			</span>
		</div>
	);
}
const painel = document.getElementById('lab')!;
async function obter(url: string, controle: string | undefined) {
	const r = await fetch(url);
	if (!r.ok) throw Error();
	const { h, ...base } = await r.json();
	const bytes = new TextEncoder().encode(JSON.stringify(base));
	const soma = Array.from(
		new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
		(n) => n.toString(16).padStart(2, '0'),
	).join('');
	if (h !== soma || h !== controle) throw Error();
	return base;
}
obter('indicadores.json', document.body.dataset.hash)
	.then(async (base) => {
		const dados = { ...base.d, ...base.b };
		render(<Laboratorio dados={dados} />, painel);
		const extra = await obter(
			'api/v1/complementos.json',
			document.body.dataset.extra,
		).catch(() => null);
		if (extra)
			render(
				<Laboratorio dados={{ ...dados, ...extra.series }} />,
				painel,
			);
	})
	.catch(() => {
		painel.textContent =
			'O consolidado não pôde ser verificado. Consulte as séries datadas abaixo.';
	});
