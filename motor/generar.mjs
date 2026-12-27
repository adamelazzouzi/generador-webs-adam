#!/usr/bin/env node
/**
 * Paso 2 del pipeline v3: Generador estático dual (demo multi-slug / prod aislado).
 * Emite index.html, aviso-legal.html, privacidad.html, cookies.html y 404.html.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validarCliente } from './src/lib/validar-datos.mjs';
import { renderPagina404, renderPaginaInicio, renderPaginaLegal } from './src/templates/taller.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(
  process.argv
    .slice(2)
    .filter((a) => a.startsWith('--'))
    .map((a) => {
      const [k, ...rest] = a.slice(2).split('=');
      return [k, rest.length ? rest.join('=') : true];
    }),
);

const modo = args.modo === 'prod' ? 'prod' : 'demo';
const filtroCliente = typeof args.cliente === 'string' ? args.cliente : '';
const urlBase = (typeof args['url-base'] === 'string' && args['url-base'].trim()
  ? args['url-base']
  : 'https://generador-webs-adam.pages.dev'
).replace(/\/+$/, '');

const rutaDatos = path.join(DIR, 'data', 'clientes.json');
if (!fs.existsSync(rutaDatos)) {
  console.error('✗ No existe motor/data/clientes.json. Ejecuta primero: node motor/ingestar.mjs');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(rutaDatos, 'utf8'));
let objetivos = data.clientes || [];
if (filtroCliente) {
  objetivos = objetivos.filter((c) => c.slug === filtroCliente || c.id === filtroCliente);
  if (!objetivos.length) {
    console.error(`✗ No se encontró el cliente "${filtroCliente}".`);
    process.exit(1);
  }
}

function copiarAssetsCompartidos(destinoShared) {
  fs.mkdirSync(path.join(destinoShared, 'imagenes'), { recursive: true });
  fs.copyFileSync(path.join(DIR, 'src', 'shared', 'estilos.css'), path.join(destinoShared, 'estilos.css'));
  fs.copyFileSync(path.join(DIR, 'src', 'shared', 'app.js'), path.join(destinoShared, 'app.js'));
  const dirImgOrigen = path.join(DIR, 'shared', 'imagenes');
  if (fs.existsSync(dirImgOrigen)) {
    for (const archivo of fs.readdirSync(dirImgOrigen)) {
      fs.copyFileSync(path.join(dirImgOrigen, archivo), path.join(destinoShared, 'imagenes', archivo));
    }
  }
}

function aplicarOverride(cliente) {
  const rutaOverride = path.join(DIR, 'overrides', `${cliente.id}.json`);
  if (!fs.existsSync(rutaOverride)) return cliente;
  const ov = JSON.parse(fs.readFileSync(rutaOverride, 'utf8'));
  return {
    ...cliente,
    ...ov,
    identidad: { ...cliente.identidad, ...(ov.identidad || {}) },
    ubicacion: { ...cliente.ubicacion, ...(ov.ubicacion || {}) },
    contacto: { ...cliente.contacto, ...(ov.contacto || {}) },
    legal: { ...cliente.legal, ...(ov.legal || {}) },
    seo: { ...cliente.seo, ...(ov.seo || {}) },
    tema: { ...cliente.tema, ...(ov.tema || {}) },
  };
}

let generados = 0;
let fallos = 0;

if (modo === 'demo') {
  const dirOut = path.join(DIR, 'dist-demos');
  fs.rmSync(dirOut, { recursive: true, force: true });
  fs.mkdirSync(dirOut, { recursive: true });
  copiarAssetsCompartidos(path.join(dirOut, 'shared'));

  const headers = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  X-Robots-Tag: noindex, nofollow

/shared/*
  Cache-Control: public, max-age=31536000, immutable
`;
  fs.writeFileSync(path.join(dirOut, '_headers'), headers);
  fs.writeFileSync(path.join(dirOut, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  fs.writeFileSync(path.join(dirOut, '404.html'), renderPagina404(null, { baseAssets: '/shared' }));

  for (const base of objetivos) {
    const cliente = aplicarOverride(base);
    const val = validarCliente(cliente, 'demo');
    if (!val.valido) {
      console.error(`✗ [${cliente.slug}]`, val.errores.join(' | '));
      fallos++;
      continue;
    }
    const dirCliente = path.join(dirOut, cliente.slug);
    fs.mkdirSync(dirCliente, { recursive: true });
    fs.writeFileSync(path.join(dirCliente, 'index.html'), renderPaginaInicio(cliente, { modo: 'demo', urlBase, baseAssets: '/shared' }));
    fs.writeFileSync(path.join(dirCliente, 'aviso-legal.html'), renderPaginaLegal(cliente, 'aviso-legal', { modo: 'demo', urlBase, baseAssets: '/shared' }));
    fs.writeFileSync(path.join(dirCliente, 'privacidad.html'), renderPaginaLegal(cliente, 'privacidad', { modo: 'demo', urlBase, baseAssets: '/shared' }));
    fs.writeFileSync(path.join(dirCliente, 'cookies.html'), renderPaginaLegal(cliente, 'cookies', { modo: 'demo', urlBase, baseAssets: '/shared' }));
    generados++;
  }

  console.log(`✓ Build demo v3 completado: ${generados} webs generadas (${fallos} con error) → motor/dist-demos/`);
} else {
  if (!filtroCliente) {
    console.error('✗ En modo prod debes indicar --cliente=<slug|id>.');
    process.exit(1);
  }
  const cliente = aplicarOverride(objetivos[0]);
  const val = validarCliente(cliente, 'prod');
  if (!val.valido) {
    console.error(`✗ Build prod bloqueado para [${cliente.slug}]:`);
    val.errores.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }
  const dirOut = path.join(DIR, 'dist-prod', cliente.slug);
  fs.rmSync(dirOut, { recursive: true, force: true });
  fs.mkdirSync(dirOut, { recursive: true });
  copiarAssetsCompartidos(path.join(dirOut, 'shared'));
  const dominio = urlBase || cliente.seo.dominio;
  fs.writeFileSync(path.join(dirOut, 'index.html'), renderPaginaInicio(cliente, { modo: 'prod', urlBase: dominio, baseAssets: '/shared' }));
  fs.writeFileSync(path.join(dirOut, 'aviso-legal.html'), renderPaginaLegal(cliente, 'aviso-legal', { modo: 'prod', urlBase: dominio, baseAssets: '/shared' }));
  fs.writeFileSync(path.join(dirOut, 'privacidad.html'), renderPaginaLegal(cliente, 'privacidad', { modo: 'prod', urlBase: dominio, baseAssets: '/shared' }));
  fs.writeFileSync(path.join(dirOut, 'cookies.html'), renderPaginaLegal(cliente, 'cookies', { modo: 'prod', urlBase: dominio, baseAssets: '/shared' }));
  fs.writeFileSync(path.join(dirOut, '404.html'), renderPagina404(cliente, { baseAssets: '/shared' }));
  fs.writeFileSync(path.join(dirOut, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${dominio}/sitemap.xml\n`);
  fs.writeFileSync(
    path.join(dirOut, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${dominio}/</loc></url>\n  <url><loc>${dominio}/aviso-legal.html</loc></url>\n  <url><loc>${dominio}/privacidad.html</loc></url>\n  <url><loc>${dominio}/cookies.html</loc></url>\n</urlset>\n`,
  );
  console.log(`✓ Build prod v3 completado: motor/dist-prod/${cliente.slug}/`);
}

if (fallos > 0) process.exit(1);
