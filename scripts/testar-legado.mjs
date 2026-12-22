import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const pasta = mkdtempSync(resolve('__tmp__teste-tr-'));
const arquivo = resolve(process.argv[2], 'dist/run.js');
const simular = join(pasta, 'simular.mjs');
writeFileSync(
	simular,
	`
globalThis.fetch=async url=>{
  if(!url.startsWith('https://api.bcb.gov.br/dados/serie/bcdata.sgs.226/dados?')) throw Error('Fonte inesperada')
  return Response.json(Array.from({length:240},(_,i)=>({data:new Date(Date.UTC(2025,0,i+1)).toISOString(),valor:'0.00'})))
}
`,
);
execFileSync(
	process.execPath,
	['--import', pathToFileURL(simular).href, arquivo],
	{ cwd: pasta, timeout: 15000, windowsHide: true },
);
const x = JSON.parse(
	readFileSync(join(pasta, 'indices.json'), 'utf8'),
);
assert.equal(x.indices.tr.current, 0);
assert.ok(x.indices.tr.src.length >= 1);
assert.ok(
	Date.parse(x.updated) > 0 && Date.parse(x.indices.tr.updated) > 0,
);
console.log('Cliente Node validado com TR zero e fonte simulada');
