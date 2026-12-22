import { readFileSync, writeFileSync } from 'node:fs';
import { validarEntrega, preservar } from '../motor/pacote.ts';

const [controle, saida, piso] = process.argv.slice(2);
const { pacote } = validarEntrega(readFileSync(controle));
if (piso)
	preservar(validarEntrega(readFileSync(piso), false).pacote, pacote);
if (saida)
	writeFileSync(saida, JSON.stringify(pacote), { flag: 'wx' });
console.log(
	pacote.h,
	Buffer.byteLength(JSON.stringify(pacote)),
	'bytes',
);
