#!/usr/bin/env node
/**
 * Paso 1 del pipeline v3: Ingesta CSV/Apify JSON → normaliza (opcionalmente fusiona) → motor/data/clientes.json
 * Uso:
 *   node motor/ingestar.mjs [ruta] [--fusionar] [--campana=nombre] [--sector=talleres|peluqueria|reformas] [--excluir-con-web] [--sin-hash]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fusionarClientes, normalizarRegistros, parseCSV } from './src/lib/normalizar.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flags = Object.fromEntries(
  args
    .filter((a) => a.startsWith('--'))
    .map((a) => {
      const [k, ...rest] = a.slice(2).split('=');
      return [k, rest.length ? rest.join('=') : true];
    }),
);

const incluirHashEnSlug = !flags['sin-hash'];
const fusionar = Boolean(flags.fusionar);
const excluirConWeb = Boolean(flags['excluir-con-web']);
const campana = typeof flags.campana === 'string' ? flags.campana : 'aragon-talleres';
const sectorForzado = typeof flags.sector === 'string' ? flags.sector : '';

const rutaEntrada = args.find((a) => !a.startsWith('--')) || path.join(DIR, 'data', 'talleres.csv');
const rutaSalida = path.join(DIR, 'data', 'clientes.json');

const contenido = fs.readFileSync(rutaEntrada, 'utf8');
let filas = [];
if (rutaEntrada.endsWith('.json')) {
  const parsed = JSON.parse(contenido);
  filas = Array.isArray(parsed) ? parsed : parsed.items || parsed.clientes || [];
} else {
  filas = parseCSV(contenido);
}

const nuevoLote = normalizarRegistros(filas, {
  incluirHashEnSlug,
  sectorForzado,
  campana,
  excluirConWeb,
});

let clientesFinal = nuevoLote.clientes;
let resumenFinal = nuevoLote.resumen;

if (fusionar && fs.existsSync(rutaSalida)) {
  const previo = JSON.parse(fs.readFileSync(rutaSalida, 'utf8'));
  const fusion = fusionarClientes(previo.clientes || [], nuevoLote.clientes);
  clientesFinal = fusion.clientes;
  resumenFinal = fusion.resumen;
  console.log(`✓ Fusión incremental: +${fusion.anadidos} añadidos, ${fusion.duplicadosSaltados} duplicados saltados`);
}

fs.mkdirSync(path.dirname(rutaSalida), { recursive: true });
fs.writeFileSync(
  rutaSalida,
  JSON.stringify({ generadoEn: new Date().toISOString(), resumen: resumenFinal, clientes: clientesFinal }, null, 2),
);

console.log('✓ Ingesta v3 completada');
console.log(JSON.stringify(resumenFinal, null, 2));
console.log(`→ Guardado en: ${path.relative(process.cwd(), rutaSalida)}`);
