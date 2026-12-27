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
function Laboratorio({ dados }: { dados: Record<string, Serie> }) {
	const [id, selecionar] = useState('433'),
		[n, periodo] = useState(12);
	const x = dados[id],
		nivel = id === 'pnad',
		brutos = x.a
			.slice(id === 'ibc' ? -n - 1 : -n)
			.map((v) => v / escala(id));
	const valores =
		id === 'ibc' ?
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
	const nomes: Record<string, string> = {
		...cfg.sgs,
		...cfg.bolsas,
		...cfg.adicionais,
	};
	return (
		<article>
			<div class="controles">
				<label>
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
				<div
					class="periodos"
					role="group"
					aria-label="Período do gráfico"
				>
					{cfg.janelas
						.filter((k) => k <= x.a.length - (id === 'ibc' ? 1 : 0))
						.map((k) => (
							<button
								aria-label={k + ' meses'}
								aria-pressed={k === n}
								onClick={() => periodo(k)}
							>
								{k} m
							</button>
						))}
				</div>
			</div>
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
		</article>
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
