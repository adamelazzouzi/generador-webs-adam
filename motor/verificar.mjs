#!/usr/bin/env node
/**
 * Paso 3 del pipeline v4: QA automático (fail-fast).
 * Audita WCAG AA (6 paletas), _headers, 404.html, cookies.html, peso de imágenes (<300 KB), OG, JSON-LD y enlaces.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETAS, auditarPaleta } from './src/lib/tema.mjs';
import { resolverContacto } from './src/lib/validar-datos.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const modo = process.argv.includes('--modo=prod') ? 'prod' : 'demo';
const dirClientes = path.join(DIR, 'data', 'clientes.json');
const dirBuild = path.join(DIR, modo === 'prod' ? 'dist-prod' : 'dist-demos');

const fallos = [];
let verificadas = 0;
const variantesVistas = new Set();

// 1. Auditoría WCAG AA
for (const paleta of Object.values(PALETAS)) {
  for (const par of auditarPaleta(paleta)) {
    if (!par.cumpleAA) {
      fallos.push(`WCAG AA fallido en ${paleta.id} (${par.nombre}): ${par.ratio}:1 < ${par.minimo}:1`);
    }
  }
}

// 2. Auditoría de peso de imágenes compartidas (<300 KB para OG/WhatsApp y carga 4G rápida)
const dirImgs = path.join(dirBuild, 'shared', 'imagenes');
if (fs.existsSync(dirImgs)) {
  for (const archivo of fs.readdirSync(dirImgs)) {
    const stats = fs.statSync(path.join(dirImgs, archivo));
    if (stats.size > 300 * 1024) {
      fallos.push(`Imagen compartida excede 300 KB (${Math.round(stats.size / 1024)} KB): ${archivo}`);
    }
  }
}

// 3. Cabeceras Cloudflare Pages + 404.html global
if (modo === 'demo') {
  const headersPath = path.join(dirBuild, '_headers');
  if (!fs.existsSync(headersPath)) {
    fallos.push('Falta dist-demos/_headers');
  } else {
    const h = fs.readFileSync(headersPath, 'utf8');
    const bloqueGlobal = h.split('/shared/*')[0] || '';
    if (/Cache-Control:/i.test(bloqueGlobal)) {
      fallos.push('_headers define Cache-Control en /* (colisiona con /shared/*).');
    }
    if (!/X-Robots-Tag:\s*noindex/i.test(bloqueGlobal)) {
      fallos.push('_headers en demo debe incluir X-Robots-Tag: noindex.');
    }
  }
  if (!fs.existsSync(path.join(dirBuild, '404.html'))) {
    fallos.push('Falta dist-demos/404.html');
  }
  if (fs.existsSync(path.join(dirBuild, 'index.html'))) {
    fallos.push('dist-demos no debe exponer index.html público en /.');
  }
}

// 4. Verificación por web generada
const { clientes } = JSON.parse(fs.readFileSync(dirClientes, 'utf8'));
for (const cliente of clientes) {
  const dirWeb = path.join(dirBuild, cliente.slug);
  if (!fs.existsSync(dirWeb)) continue;

  const indexHtml = fs.readFileSync(path.join(dirWeb, 'index.html'), 'utf8');
  const privPath = path.join(dirWeb, 'privacidad.html');
  const cookiesPath = path.join(dirWeb, 'cookies.html');
  const avisoPath = path.join(dirWeb, 'aviso-legal.html');

  if (!fs.existsSync(avisoPath) || !fs.existsSync(privPath) || !fs.existsSync(cookiesPath)) {
    fallos.push(`[${cliente.slug}] Falta alguna página legal (aviso-legal, privacidad o cookies).`);
    continue;
  }

  const privHtml = fs.readFileSync(privPath, 'utf8');
  const cookiesHtml = fs.readFileSync(cookiesPath, 'utf8');
  const contacto = resolverContacto(cliente);
  variantesVistas.add(cliente.tema?.variante || 'editorial');

  const titulo = cliente.identidad.nombre;
  if (titulo.length >= 8 && titulo === titulo.toUpperCase()) {
    fallos.push(`[${cliente.slug}] Titular sin normalizar en mayúsculas: "${titulo}".`);
  }

  if (modo === 'demo' && !indexHtml.includes('content="noindex, nofollow"')) {
    fallos.push(`[${cliente.slug}] Falta meta robots noindex en demo.`);
  }
  if (modo === 'prod' && indexHtml.includes('content="noindex')) {
    fallos.push(`[${cliente.slug}] Web prod no debe incluir noindex.`);
  }
  if (!indexHtml.includes('property="og:image"')) {
    fallos.push(`[${cliente.slug}] Falta meta og:image para WhatsApp.`);
  }
  if (!indexHtml.includes('type="image/svg+xml"')) {
    fallos.push(`[${cliente.slug}] Falta type="image/svg+xml" en el favicon.`);
  }
  if (!indexHtml.includes('<details class="faq-item"')) {
    fallos.push(`[${cliente.slug}] Falta bloque FAQ accesible.`);
  }
  if (!indexHtml.includes('./cookies.html') || !cookiesHtml.includes('Política de cookies')) {
    fallos.push(`[${cliente.slug}] Falta enlace o contenido de cookies.html.`);
  }

  const heroFile = cliente.assets?.heroFile;
  if (heroFile && !fs.existsSync(path.join(dirBuild, 'shared', 'imagenes', heroFile))) {
    fallos.push(`[${cliente.slug}] Imagen hero ausente: ${heroFile}`);
  }

  if (contacto.metodo === 'whatsapp' || contacto.metodo === 'instagram') {
    if (!privHtml.includes('Meta Platforms')) {
      fallos.push(`[${cliente.slug}] Privacidad omite referencia a Meta Platforms para canal ${contacto.metodo}.`);
    }
  } else if (privHtml.includes('Meta Platforms')) {
    fallos.push(`[${cliente.slug}] Privacidad menciona Meta Platforms innecesariamente en canal teléfono.`);
  }

  if (contacto.esExterno) {
    const anchors = indexHtml.match(/<a\b[^>]*>/g) || [];
    const ext = anchors.filter((tag) => tag.includes('https://wa.me/') || tag.includes('https://instagram.com/'));
    if (!ext.length) {
      fallos.push(`[${cliente.slug}] Falta enlace externo de contacto (${contacto.metodo}).`);
    }
    for (const tag of ext) {
      if (!/target="_blank"/.test(tag) || !/rel="noopener noreferrer"/.test(tag)) {
        fallos.push(`[${cliente.slug}] Enlace externo sin target="_blank" rel="noopener noreferrer": ${tag}`);
      }
    }
  }

  const mLd = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!mLd) {
    fallos.push(`[${cliente.slug}] Falta bloque JSON-LD.`);
  } else {
    try {
      const ld = JSON.parse(mLd[1]);
      for (const clave of ['telephone', 'email', 'url']) {
        if (clave in ld && !ld[clave]) {
          fallos.push(`[${cliente.slug}] JSON-LD incluye clave vacía: ${clave}`);
        }
      }
    } catch {
      fallos.push(`[${cliente.slug}] JSON-LD inválido.`);
    }
  }

  verificadas++;
}

if (fallos.length > 0) {
  console.error(`✗ Verificación v4 fallida (${fallos.length} errores):`);
  fallos.slice(0, 20).forEach((f) => console.error(`  - ${f}`));
  process.exit(1);
}

console.log(
  `✓ Verificación v4 superada: ${verificadas} webs, ${variantesVistas.size} variantes estructurales, cookies.html y ${Object.keys(PALETAS).length} paletas WCAG AA sin errores.`,
);
