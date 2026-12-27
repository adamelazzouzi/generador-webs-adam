/**
 * Generador SEO, meta OG y JSON-LD limpio v3 (multi-nicho Schema.org).
 */
import { obtenerPack } from '../packs/index.mjs';
import { obtenerPaleta } from './tema.mjs';

export function escaparHtml(texto = '') {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generarJsonLd(cliente, modo = 'demo') {
  const pack = obtenerPack(cliente.identidad?.sector || 'talleres');
  const doc = {
    '@context': 'https://schema.org',
    '@type': pack.schemaType || 'LocalBusiness',
    name: cliente.identidad.nombre,
    description: cliente.seo.descripcion,
    address: {
      '@type': 'PostalAddress',
      addressLocality: cliente.ubicacion.municipio,
      addressRegion: cliente.ubicacion.provincia,
      addressCountry: 'ES',
    },
  };

  if (cliente.ubicacion.direccion) doc.address.streetAddress = cliente.ubicacion.direccion;
  if (cliente.ubicacion.codigoPostal) doc.address.postalCode = cliente.ubicacion.codigoPostal;
  if (cliente.contacto.telefono) doc.telephone = cliente.contacto.telefono;
  if (cliente.contacto.email) doc.email = cliente.contacto.email;
  if (cliente.ubicacion.urlMaps) doc.hasMap = cliente.ubicacion.urlMaps;
  if (modo === 'prod' && cliente.seo.dominio) doc.url = cliente.seo.dominio;
  if (Array.isArray(cliente.horario) && cliente.horario.length > 0) {
    doc.openingHours = cliente.horario;
  }
  if (cliente.reputacion?.puntuacion > 0 && cliente.reputacion?.resenas > 0) {
    doc.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: String(cliente.reputacion.puntuacion),
      reviewCount: String(cliente.reputacion.resenas),
    };
  }

  return JSON.stringify(doc, null, 2).replace(/</g, '\\u003c');
}

function inicialesFavicon(nombre = 'W') {
  const palabras = String(nombre).trim().split(/\s+/).filter(Boolean);
  if (palabras.length >= 2) return (palabras[0][0] + palabras[1][0]).toUpperCase();
  return (palabras[0] || 'W').slice(0, 2).toUpperCase();
}

export function generarMetaHead(cliente, opciones = {}) {
  const {
    modo = 'demo',
    urlBase = '',
    baseImagenes = '/shared/imagenes',
    tituloPagina,
    rutaRelativa = '',
  } = opciones;

  const paleta = obtenerPaleta(cliente.tema?.paletaId, cliente.tema?.acentoPersonalizado);
  const tituloDefecto =
    cliente.seo?.titulo?.trim() ||
    `${cliente.identidad.nombre} — ${cliente.identidad.categoria} en ${cliente.ubicacion.municipio}`;
  const titulo = tituloPagina || tituloDefecto;
  const descripcion = cliente.seo.descripcion;
  const robots = modo === 'demo' ? 'noindex, nofollow' : 'index, follow';
  const heroFile = cliente.assets?.heroFile || `${cliente.identidad.subnicho}.jpg`;
  const rutaOg = `${urlBase ? urlBase.replace(/\/$/, '') : ''}${baseImagenes}/${heroFile}`;
  const urlCanonica = urlBase ? `${urlBase.replace(/\/$/, '')}${rutaRelativa}` : '';
  const ini = encodeURIComponent(inicialesFavicon(cliente.identidad.nombre));
  const bgFav = encodeURIComponent(paleta.primario);

  return [
    `<title>${escaparHtml(titulo)}</title>`,
    `<meta name="description" content="${escaparHtml(descripcion)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<meta name="theme-color" content="${escaparHtml(paleta.primario)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="es_ES" />`,
    `<meta property="og:site_name" content="${escaparHtml(cliente.identidad.nombre)}" />`,
    `<meta property="og:title" content="${escaparHtml(titulo)}" />`,
    `<meta property="og:description" content="${escaparHtml(descripcion)}" />`,
    `<meta property="og:image" content="${escaparHtml(rutaOg)}" />`,
    `<meta property="og:image:alt" content="${escaparHtml(cliente.identidad.nombre)}" />`,
    urlCanonica ? `<meta property="og:url" content="${escaparHtml(urlCanonica)}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escaparHtml(titulo)}" />`,
    `<meta name="twitter:description" content="${escaparHtml(descripcion)}" />`,
    `<meta name="twitter:image" content="${escaparHtml(rutaOg)}" />`,
    urlCanonica && modo === 'prod' ? `<link rel="canonical" href="${escaparHtml(urlCanonica)}" />` : '',
    `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='${bgFav}'/%3E%3Ctext x='16' y='21' text-anchor='middle' font-family='system-ui,sans-serif' font-size='13' font-weight='700' fill='%23fff'%3E${ini}%3C/text%3E%3C/svg%3E" />`,
  ]
    .filter(Boolean)
    .join('\n  ');
}

