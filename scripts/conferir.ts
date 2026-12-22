import {readFileSync,writeFileSync} from 'node:fs'
import {conferir,preservar} from '../motor/pacote.ts'

const [controle,saida,piso]=process.argv.slice(2)
const {pacote}=conferir(readFileSync(controle))
if(piso) preservar(conferir(readFileSync(piso),Date.now(),false).pacote,pacote)
if(saida) writeFileSync(saida,JSON.stringify(pacote),{flag:'wx'})
console.log(pacote.h,Buffer.byteLength(JSON.stringify(pacote)),'bytes')
