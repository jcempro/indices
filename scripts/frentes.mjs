import { readFileSync, writeFileSync } from 'node:fs';
const ft = JSON.parse(readFileSync('frentes/FT-001.json', 'utf8'));
const texto = (s) =>
	s.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const status = ['🟢 concluído', '🟡 em andamento', '⚪ pendente'];
const linha = (etapa, i) => {
	const [nome, ...tarefas] = etapa;
	const estados = ft.estados[i];
	const grupo =
		estados.every((n) => n === 0) ? 0
		: estados.every((n) => n === 2) ? 2
		: 1;
	return tarefas
		.map(
			(t, k) =>
				'<tr>' +
				(k ? '' : (
					'<th rowspan="' +
					tarefas.length +
					'">' +
					texto(nome) +
					' · ' +
					status[grupo] +
					'</th>'
				)) +
				'<td>' +
				texto(t) +
				'</td><td>' +
				status[estados[k]] +
				'</td></tr>',
		)
		.join('\n');
};
const inicio =
	'# Implementações em andamento\n\nProgresso das frentes técnicas.\n';
const trecho =
	ft.status === 'concluído' ?
		''
	:	'\n## ' +
		ft.id +
		' — ' +
		ft.nome +
		'\n\n' +
		ft.objetivo +
		'\n\n<table>\n' +
		ft.etapas.map(linha).join('\n') +
		'\n</table>\n';
writeFileSync('IMPLEMENTACOES.md', inicio + trecho);
