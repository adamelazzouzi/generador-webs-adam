#!/usr/bin/env node
/**
 * Publicador estático para Cloudflare Pages (https://<proyecto>.pages.dev/<slug>).
 * Compila sitios desde un backup de Web Generator, un .webgen.json (.trama.json) o motor/data/clientes.json
 * directamente en public/<slug>/ con sus propios assets en public/<slug>/shared/.
 *
 * Uso:
 *   npm run motor:publicar -- web-generator-backup-2026-12-27.json
 *   npm run motor:publicar -- --archivo=backup.json --url-base=https://generador-webs-adam.pages.dev
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPagina404, renderPaginaInicio, renderPaginaLegal } from './src/templates/taller.mjs';
import { slugify } from './src/lib/normalizar.mjs';
import { aplicarOverrideCliente, esSlugReservado } from './src/lib/override.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(DIR, '..');
const PUBLIC_DIR = path.join(RAIZ, 'public');
const DEFAULT_URL_BASE = 'https://generador-webs-adam.pages.dev';

const argsRaw = process.argv.slice(2);
const posicional = argsRaw.find((a) => !a.startsWith('--')) || '';
const args = Object.fromEntries(
  argsRaw
    .filter((a) => a.startsWith('--'))
    .map((a) => {
      const [k, ...rest] = a.slice(2).split('=');
      return [k, rest.length ? rest.join('=') : true];
    }),
);

const archivoEntrada = String(args.archivo || posicional || path.join(DIR, 'data', 'clientes.json'));
const rutaEntrada = path.isAbsolute(archivoEntrada)
  ? archivoEntrada
  : path.resolve(process.cwd(), archivoEntrada);

if (!fs.existsSync(rutaEntrada)) {
  console.error(`✗ No se encontró el archivo "${archivoEntrada}".`);
  console.error('  Indica un backup JSON exportado desde Web Generator o motor/data/clientes.json.');
  console.error('  Ejemplo: npm run motor:publicar -- mi-backup.json');
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(rutaEntrada, 'utf8'));
let clientes = [];
let overridesMap = {};
if (raw && raw.bundle && Array.isArray(raw.bundle.clientes)) {
  clientes = raw.bundle.clientes;
  overridesMap = raw.overridesMap || {};
} else if (raw && Array.isArray(raw.clientes)) {
  clientes = raw.clientes;
} else if (raw && raw.sitio && raw.sitio.identidad) {
  clientes = [raw.sitio];
} else if (Array.isArray(raw)) {
  clientes = raw;
} else {
  console.error('✗ El JSON no tiene un formato compatible (backup, clientes.json, .webgen.json o .trama.json).');
  process.exit(1);
}

const urlBase = String(args['url-base'] || DEFAULT_URL_BASE).replace(/\/+$/, '');
const soloSlug = typeof args.sitio === 'string' ? slugify(args.sitio) : '';

if (soloSlug) {
  clientes = clientes.filter((c) => slugify(c.slug) === soloSlug || c.id === args.sitio);
}

if (!clientes.length) {
  console.error('✗ No hay sitios que publicar en el archivo indicado.');
  process.exit(1);
}

function escribirDataUrl(dataUrl, destino) {
  const match = /^data:image\/[a-zA-Z0-9+.-]+;base64,(.+)$/.exec(String(dataUrl || ''));
  if (!match) return false;
  fs.writeFileSync(destino, Buffer.from(match[1], 'base64'));
  return true;
}

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
const cssSrc = path.join(DIR, 'src', 'shared', 'estilos.css');
const jsSrc = path.join(DIR, 'src', 'shared', 'app.js');
const imgDirSrc = path.join(DIR, 'shared', 'imagenes');

let publicados = 0;

for (const base of clientes) {
  const ov = overridesMap[base.id];
  const slugCrudo = slugify(base.slug || base.identidad?.nombre || 'sitio');
  const slug = !slugCrudo || esSlugReservado(slugCrudo) ? `sitio-${slugCrudo || 'web'}` : slugCrudo;
  const preparado = { ...aplicarOverrideCliente(base, { modo: 'prod', override: ov }), slug };

  const dirSitio = path.join(PUBLIC_DIR, slug);
  const dirShared = path.join(dirSitio, 'shared');
  const dirImgs = path.join(dirShared, 'imagenes');
  fs.rmSync(dirSitio, { recursive: true, force: true });
  fs.mkdirSync(dirImgs, { recursive: true });

  fs.copyFileSync(cssSrc, path.join(dirShared, 'estilos.css'));
  fs.copyFileSync(jsSrc, path.join(dirShared, 'app.js'));

  const heroFile = ov?.fotoHeroDataUrl ? 'hero-sitio.jpg' : preparado.assets.heroFile || 'mecanica.jpg';
  const secFile = ov?.fotoSecDataUrl ? 'sec-sitio.jpg' : preparado.assets.secundariaFile || 'recepcion.jpg';

  if (ov?.fotoHeroDataUrl) {
    escribirDataUrl(ov.fotoHeroDataUrl, path.join(dirImgs, heroFile));
  } else if (fs.existsSync(path.join(imgDirSrc, heroFile))) {
    fs.copyFileSync(path.join(imgDirSrc, heroFile), path.join(dirImgs, heroFile));
  }

  if (ov?.fotoSecDataUrl) {
    escribirDataUrl(ov.fotoSecDataUrl, path.join(dirImgs, secFile));
  } else if (secFile !== heroFile && fs.existsSync(path.join(imgDirSrc, secFile))) {
    fs.copyFileSync(path.join(imgDirSrc, secFile), path.join(dirImgs, secFile));
  }

  const baseAssets = `/${slug}/shared`;
  const sitioFinal = {
    ...preparado,
    assets: {
      ...preparado.assets,
      heroFile,
      secundariaFile: secFile,
      hero: `${baseAssets}/imagenes/${heroFile}`,
      secundaria: `${baseAssets}/imagenes/${secFile}`,
      og: `${baseAssets}/imagenes/${heroFile}`,
    },
  };

  const renderOpts = {
    modo: 'prod',
    urlBase,
    baseAssets,
    baseImagenes: `${baseAssets}/imagenes`,
  };

  fs.writeFileSync(
    path.join(dirSitio, 'index.html'),
    renderPaginaInicio(sitioFinal, { ...renderOpts, rutaRelativa: `/${slug}/` }),
  );
  fs.writeFileSync(
    path.join(dirSitio, 'aviso-legal.html'),
    renderPaginaLegal(sitioFinal, 'aviso-legal', { ...renderOpts, rutaRelativa: `/${slug}/aviso-legal.html` }),
  );
  fs.writeFileSync(
    path.join(dirSitio, 'privacidad.html'),
    renderPaginaLegal(sitioFinal, 'privacidad', { ...renderOpts, rutaRelativa: `/${slug}/privacidad.html` }),
  );
  fs.writeFileSync(
    path.join(dirSitio, 'cookies.html'),
    renderPaginaLegal(sitioFinal, 'cookies', { ...renderOpts, rutaRelativa: `/${slug}/cookies.html` }),
  );
  fs.writeFileSync(path.join(dirSitio, '404.html'), renderPagina404(sitioFinal, { baseAssets }));

  publicados++;
  console.log(`✓ Publicado: ${urlBase}/${slug} → public/${slug}/`);
}

console.log(`\n✓ Listo: ${publicados} ${publicados === 1 ? 'web lista' : 'webs listas'} en public/. Haz commit y push a GitHub para desplegar en Cloudflare Pages.`);
