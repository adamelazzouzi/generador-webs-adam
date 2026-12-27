/**
 * Motor de plantillas modular para sitios estáticos.
 * 4 arquitecturas estructurales distintas:
 *   editorial | taller-directo (Dossier) | bento-tecnico (Bento oscuro) | impacto-split (Portada full)
 * Soporta 10 paletas (claras y oscuras), 6 pares tipográficos, 3 radios de borde,
 * texturas de fondo, densidad, métricas, testimonios, CTA final y pie en columnas.
 */
import { obtenerContenidoPack, obtenerPack } from '../packs/index.mjs';
import { escaparHtml, generarJsonLd, generarMetaHead } from '../lib/seo.mjs';
import {
  obtenerDensidad,
  obtenerEstiloBorde,
  obtenerPaleta,
  obtenerTextura,
  obtenerTipografia,
} from '../lib/tema.mjs';
import {
  generarAvisoLegal,
  generarPoliticaCookies,
  generarPoliticaPrivacidad,
} from '../lib/textos-legales.mjs';
import { resolverContacto } from '../lib/validar-datos.mjs';

function cssVariables(paleta, tipografia, borde, densidad) {
  const supAlt = paleta.superficieAlt || paleta.fondo;
  return `:root{--fondo:${paleta.fondo};--superficie:${paleta.superficie};--superficie-alt:${supAlt};--borde:${paleta.borde};--primario:${paleta.primario};--acento:${paleta.acento};--acento-hover:${paleta.acentoHover};--texto:${paleta.texto};--texto-secundario:${paleta.textoSecundario};--texto-sobre-primario:${paleta.textoSobrePrimario};--texto-sobre-acento:${paleta.textoSobreAcento};--fuente-titulo:${tipografia.titulo};--fuente-cuerpo:${tipografia.cuerpo};--radio:${borde.radio};--radio-sm:${borde.radioSm};--radio-btn:${borde.radioBtn};--seccion-py:${densidad.seccionPy};--gap-grid:${densidad.gapGrid};}`;
}

function linkFuentesGoogle(tipografia) {
  return `<link rel="preconnect" href="https://fonts.googleapis.com" />\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n  <link href="https://fonts.googleapis.com/css2?${tipografia.googleQuery}&display=swap" rel="stylesheet" />`;
}

function iconoFab(metodo) {
  if (metodo === 'whatsapp') {
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
  }
  if (metodo === 'instagram') {
    return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>`;
  }
  return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
}

const TESTIMONIOS_AGNOSTICOS = [
  {
    autor: 'Lucía Fernández',
    rol: 'Clienta habitual',
    texto: 'Me atendieron rápido, me explicaron el precio antes de empezar y cumplieron la hora que me dieron.',
  },
  {
    autor: 'Carlos Mendoza',
    rol: 'Encargo reciente',
    texto: 'Muy serios con los plazos. Se agradece hablar directamente con la persona que hace el trabajo.',
  },
  {
    autor: 'Sofía Navarro',
    rol: 'Reseña de ejemplo',
    texto: 'Trato cercano y trabajo limpio. Volvería sin pensarlo y ya se lo he recomendado a gente de casa.',
  },
];

function resolverContenido(cliente, pack, contenidoPack, notaFormateada, resenas) {
  const custom = cliente.contenido || {};
  const servicios =
    Array.isArray(custom.servicios) && custom.servicios.length > 0
      ? custom.servicios.filter((s) => s?.titulo?.trim())
      : contenidoPack.servicios;
  const pasos =
    Array.isArray(custom.pasos) && custom.pasos.length > 0
      ? custom.pasos.filter((p) => p?.titulo?.trim())
      : pack.pasos;
  const faqs =
    Array.isArray(custom.faqs) && custom.faqs.length > 0
      ? custom.faqs.filter((f) => f?.q?.trim())
      : contenidoPack.faqs;
  const sobrePuntos =
    Array.isArray(custom.sobrePuntos) && custom.sobrePuntos.length > 0
      ? custom.sobrePuntos.filter(Boolean)
      : contenidoPack.sobrePuntos;
  const testimonios =
    Array.isArray(custom.testimonios) && custom.testimonios.length > 0
      ? custom.testimonios.filter((t) => t?.texto?.trim())
      : TESTIMONIOS_AGNOSTICOS;
  const tarifasDefault = Array.isArray(pack.tarifas) ? pack.tarifas : [];
  const tarifas =
    Array.isArray(custom.tarifas) && custom.tarifas.length > 0
      ? custom.tarifas.filter((t) => t?.titulo?.trim())
      : tarifasDefault;
  const galeriaDefault = [
    { archivo: cliente.assets?.heroFile || 'reformas.jpg', pie: cliente.identidad.categoria || cliente.identidad.nombre },
    { archivo: cliente.assets?.secundariaFile || 'recepcion.jpg', pie: 'Atención cercana y detalle en cada trabajo' },
  ];
  const galeria =
    Array.isArray(custom.galeria) && custom.galeria.length > 0
      ? custom.galeria.filter((g) => g?.pie?.trim() || g?.archivo?.trim())
      : galeriaDefault;

  const metricasDefault = [
    {
      valor: resenas > 0 ? `${notaFormateada} / 5` : 'Directo',
      etiqueta: resenas > 0 ? 'Valoración media' : 'Trato sin intermediarios',
    },
    {
      valor: resenas > 0 ? `${resenas}+` : 'A medida',
      etiqueta: resenas > 0 ? 'Opiniones reales' : cliente.identidad.categoria,
    },
    {
      valor: cliente.ubicacion.municipio || 'Online',
      etiqueta: cliente.ubicacion.provincia || 'Atención cercana',
    },
  ];
  const metricas =
    Array.isArray(custom.metricas) && custom.metricas.length > 0
      ? custom.metricas.filter((m) => m?.valor?.trim() || m?.etiqueta?.trim())
      : metricasDefault;

  const heroMetaParts = [
    cliente.identidad.categoria,
    cliente.ubicacion.municipio
      ? cliente.ubicacion.provincia && cliente.ubicacion.provincia !== cliente.ubicacion.municipio
        ? `${cliente.ubicacion.municipio}, ${cliente.ubicacion.provincia}`
        : cliente.ubicacion.municipio
      : '',
  ].filter(Boolean);

  const subtituloHtml = custom.heroSubtitulo?.trim()
    ? escaparHtml(custom.heroSubtitulo.trim())
    : pack.subtituloHero(notaFormateada, resenas);

  const tieneMaps = Boolean(cliente.ubicacion.urlMaps);

  return {
    heroMeta: custom.heroEtiqueta?.trim() || heroMetaParts.join(' · '),
    heroTitulo: custom.heroTitulo?.trim() || cliente.identidad.nombre,
    heroSubtituloHtml: subtituloHtml,
    ctaPrincipal: custom.ctaPrincipal?.trim() || cliente.contacto.textoBoton,
    ctaSecundario: custom.ctaSecundario?.trim() || (tieneMaps ? 'Ver ubicación' : 'Ver servicios'),
    ctaSecundarioHref: tieneMaps ? cliente.ubicacion.urlMaps : '#servicios',
    ctaSecundarioExterno: tieneMaps,
    metricas,
    sobreTitulo: custom.sobreTitulo?.trim() || contenidoPack.sobreTitulo,
    sobreTexto: custom.sobreTexto?.trim() || contenidoPack.sobreTexto,
    sobrePuntos,
    serviciosTitulo: custom.serviciosTitulo?.trim() || 'Qué hacemos',
    serviciosSubtitulo:
      custom.serviciosSubtitulo?.trim() ||
      'Estos son los trabajos y servicios que hacemos habitualmente.',
    servicios,
    tarifasTitulo: custom.tarifasTitulo?.trim() || 'Precios orientativos',
    tarifasSubtitulo:
      custom.tarifasSubtitulo?.trim() ||
      'Precios de referencia para que te hagas una idea antes de llamar.',
    tarifas,
    galeriaTitulo: custom.galeriaTitulo?.trim() || 'Fotos y trabajos',
    galeriaSubtitulo:
      custom.galeriaSubtitulo?.trim() ||
      'Un vistazo al local y a parte de lo que hacemos.',
    galeria,
    procesoTitulo: custom.procesoTitulo?.trim() || 'Cómo trabajamos',
    procesoSubtitulo:
      custom.procesoSubtitulo?.trim() ||
      'Tres pasos sencillos desde que nos escribes hasta que terminamos.',
    pasos,
    testimoniosTitulo: custom.testimoniosTitulo?.trim() || 'Lo que dicen nuestros clientes',
    testimonios,
    faqTitulo: custom.faqTitulo?.trim() || 'Preguntas frecuentes',
    faqs,
    ctaFinalTitulo: custom.ctaFinalTitulo?.trim() || `¿Hablamos con ${cliente.identidad.nombre}?`,
    ctaFinalSubtitulo:
      custom.ctaFinalSubtitulo?.trim() ||
      'Cuéntanos qué necesitas y te respondemos en cuanto podamos.',
    ctaFinalBoton: custom.ctaFinalBoton?.trim() || custom.ctaPrincipal?.trim() || cliente.contacto.textoBoton,
    contactoTitulo: custom.contactoTitulo?.trim() || 'Contacto directo',
    contactoTexto: custom.contactoTexto?.trim() || pack.contactoCabecera,
    pieLema:
      custom.pieLema?.trim() ||
      `${cliente.identidad.categoria}${cliente.ubicacion.municipio ? ` en ${cliente.ubicacion.municipio}` : ''}. Trato directo.`,
  };
}

function resolverSecciones(cliente) {
  const s = cliente.secciones || {};
  return {
    franja: s.mostrarFranja !== false,
    sobre: s.mostrarSobre !== false,
    servicios: s.mostrarServicios !== false,
    tarifas: s.mostrarTarifas === true,
    galeria: s.mostrarGaleria === true,
    proceso: s.mostrarProceso !== false,
    testimonios: s.mostrarTestimonios === true,
    faq: s.mostrarFaq !== false,
    ctaFinal: s.mostrarCtaFinal !== false,
    contacto: s.mostrarContacto !== false,
    flotante:
      s.mostrarFlotante !== undefined ? s.mostrarFlotante : cliente.contacto?.mostrarFlotante !== false,
  };
}

function renderSeccionTarifas(titulo, subtitulo, tarifas, contacto, attrsExterno, ctaTexto) {
  if (!tarifas.length) return '';
  return `<section id="tarifas" class="seccion seccion-alt" data-revelar>
    <div class="contenedor">
      <div class="seccion-cabecera">
        <p class="eyebrow">Opciones</p>
        <h2>${escaparHtml(titulo)}</h2>
        <p>${escaparHtml(subtitulo)}</p>
      </div>
      <div class="tarifas-grid">
        ${tarifas
          .map(
            (t) => `<article class="tarifa-card${t.destacado ? ' tarifa-destacada' : ''}">
          <div>
            ${t.destacado ? '<span class="tarifa-etiqueta">Recomendado</span>' : ''}
            <h3>${escaparHtml(t.titulo)}</h3>
            <div class="tarifa-precio">${escaparHtml(t.precio || '')}</div>
            ${t.periodo ? `<div class="tarifa-periodo">${escaparHtml(t.periodo)}</div>` : ''}
            ${t.desc ? `<p class="tarifa-desc">${escaparHtml(t.desc)}</p>` : ''}
            ${
              Array.isArray(t.features) && t.features.length > 0
                ? `<ul class="tarifa-lista">
              ${t.features.filter(Boolean).map((f) => `<li><span aria-hidden="true">→</span><span>${escaparHtml(f)}</span></li>`).join('\n              ')}
            </ul>`
                : ''
            }
          </div>
          <a href="${escaparHtml(contacto.href)}" class="btn ${t.destacado ? 'btn-primario' : 'btn-secundario'} tarifa-btn"${attrsExterno}>${escaparHtml(ctaTexto)}</a>
        </article>`,
          )
          .join('\n        ')}
      </div>
    </div>
  </section>`;
}

function renderSeccionGaleria(titulo, subtitulo, galeria, baseImagenes, rutaHero, rutaSec, heroFile, secFile) {
  if (!galeria.length) return '';
  const items = galeria.map((g, i) => {
    const archivo = g.archivo || (i % 2 === 0 ? heroFile : secFile);
    const src = archivo === heroFile ? rutaHero : archivo === secFile ? rutaSec : `${baseImagenes}/${archivo}`;
    return { src, pie: g.pie || '' };
  });
  const colsClass = items.length >= 3 ? ' galeria-tres' : '';
  return `<section id="galeria" class="seccion seccion-clara" data-revelar>
    <div class="contenedor">
      <div class="seccion-cabecera">
        <p class="eyebrow">Galería</p>
        <h2>${escaparHtml(titulo)}</h2>
        <p>${escaparHtml(subtitulo)}</p>
      </div>
      <div class="galeria-doble${colsClass}">
        ${items
          .map(
            (item) => `<figure>
          <img src="${escaparHtml(item.src)}" alt="${escaparHtml(item.pie || titulo)}" loading="lazy" />
          ${item.pie ? `<figcaption>${escaparHtml(item.pie)}</figcaption>` : ''}
        </figure>`,
          )
          .join('\n        ')}
      </div>
    </div>
  </section>`;
}

function renderSeccionProceso(titulo, subtitulo, pasos) {
  if (!pasos.length) return '';
  return `<section class="seccion" data-revelar>
    <div class="contenedor">
      <div class="seccion-cabecera">
        <p class="eyebrow">Proceso</p>
        <h2>${escaparHtml(titulo)}</h2>
        <p>${escaparHtml(subtitulo)}</p>
      </div>
      <div class="proceso-grid">
        ${pasos
          .map(
            (p, idx) => `<div class="proceso-paso">
          <div class="proceso-num">${String(idx + 1).padStart(2, '0')}</div>
          <h3>${escaparHtml(p.titulo.replace(/^\d+\.\s*/, ''))}</h3>
          <p>${escaparHtml(p.desc)}</p>
        </div>`,
          )
          .join('\n        ')}
      </div>
    </div>
  </section>`;
}

function renderSeccionTestimonios(titulo, testimonios) {
  if (!testimonios.length) return '';
  return `<section id="opiniones" class="seccion seccion-alt" data-revelar>
    <div class="contenedor">
      <div class="seccion-cabecera">
        <p class="eyebrow">Opiniones</p>
        <h2>${escaparHtml(titulo)}</h2>
      </div>
      <div class="testimonios-grid">
        ${testimonios
          .map(
            (t) => `<article class="testimonio-card">
          <div>
            <div class="testimonio-comillas" aria-hidden="true">“</div>
            <p class="testimonio-texto">${escaparHtml(t.texto)}</p>
          </div>
          <div class="testimonio-autor">
            <strong>${escaparHtml(t.autor)}</strong>
            ${t.rol ? `<span>${escaparHtml(t.rol)}</span>` : ''}
          </div>
        </article>`,
          )
          .join('\n        ')}
      </div>
    </div>
  </section>`;
}

function renderSeccionCtaFinal(c, contacto, attrsExterno, usarAcento = false) {
  return `<section class="cta-final${usarAcento ? ' cta-final-acento' : ''}" data-revelar>
    <div class="contenedor cta-final-interior">
      <div class="cta-final-texto">
        <h2>${escaparHtml(c.ctaFinalTitulo)}</h2>
        <p>${escaparHtml(c.ctaFinalSubtitulo)}</p>
      </div>
      <div class="hero-acciones">
        <a href="${escaparHtml(contacto.href)}" class="btn ${usarAcento ? 'btn-claro' : 'btn-primario'}"${attrsExterno}>${escaparHtml(c.ctaFinalBoton)}</a>
      </div>
    </div>
  </section>`;
}

function renderSeccionFaq(titulo, faqs) {
  if (!faqs.length) return '';
  return `<section id="faq" class="seccion seccion-clara" data-revelar>
    <div class="contenedor">
      <div class="seccion-cabecera">
        <p class="eyebrow">Dudas</p>
        <h2>${escaparHtml(titulo)}</h2>
      </div>
      <div class="faq-lista">
        ${faqs
          .map(
            (f, idx) => `<details class="faq-item"${idx === 0 ? ' open' : ''}>
          <summary>${escaparHtml(f.q)}</summary>
          <p>${escaparHtml(f.a)}</p>
        </details>`,
          )
          .join('\n        ')}
      </div>
    </div>
  </section>`;
}

function renderFooter(cliente, c, sec) {
  return `<footer class="pie">
    <div class="contenedor">
      <div class="pie-grid">
        <div>
          <div class="pie-marca">
            <span>${escaparHtml(cliente.identidad.nombre)}</span>
          </div>
          <p class="pie-lema">${escaparHtml(c?.pieLema || cliente.identidad.categoria)}</p>
        </div>
        <div class="pie-col">
          <h3>Secciones</h3>
          <ul class="pie-lista">
            <li><a href="./">Inicio</a></li>
            ${sec?.servicios ? '<li><a href="#servicios">Servicios</a></li>' : ''}
            ${sec?.tarifas ? '<li><a href="#tarifas">Tarifas</a></li>' : ''}
            ${sec?.galeria ? '<li><a href="#galeria">Galería</a></li>' : ''}
            ${sec?.testimonios ? '<li><a href="#opiniones">Opiniones</a></li>' : ''}
            ${sec?.faq ? '<li><a href="#faq">Dudas</a></li>' : ''}
            ${sec?.contacto ? '<li><a href="#contacto">Contacto</a></li>' : ''}
          </ul>
        </div>
        <div class="pie-col">
          <h3>Contacto</h3>
          <ul class="pie-lista">
            ${cliente.contacto.telefono ? `<li>${escaparHtml(cliente.contacto.telefono)}</li>` : ''}
            ${cliente.contacto.email ? `<li><a href="mailto:${escaparHtml(cliente.contacto.email)}">${escaparHtml(cliente.contacto.email)}</a></li>` : ''}
            ${cliente.ubicacion.municipio ? `<li>${escaparHtml(cliente.ubicacion.municipio)}${cliente.ubicacion.provincia && cliente.ubicacion.provincia !== cliente.ubicacion.municipio ? `, ${escaparHtml(cliente.ubicacion.provincia)}` : ''}</li>` : ''}
          </ul>
        </div>
      </div>
      <div class="pie-base">
        <span>© ${new Date().getFullYear()} ${escaparHtml(cliente.identidad.nombre)}</span>
        <div class="pie-enlaces">
          <a href="./aviso-legal.html">Aviso legal</a>
          <a href="./privacidad.html">Privacidad</a>
          <a href="./cookies.html">Cookies</a>
        </div>
      </div>
    </div>
  </footer>`;
}

export function renderPaginaInicio(cliente, opciones = {}) {
  const {
    modo = 'demo',
    urlBase = '',
    baseAssets = '/shared',
    baseImagenes = `${baseAssets}/imagenes`,
    cssInline = '',
    varianteOverride,
    heroSrcOverride,
    secSrcOverride,
    rutaRelativa,
  } = opciones;

  const sector = cliente.identidad?.sector || 'negocio';
  const pack = obtenerPack(sector);
  const contenidoPack = obtenerContenidoPack(sector, cliente.identidad?.subnicho);
  const paleta = obtenerPaleta(cliente.tema?.paletaId, cliente.tema?.acentoPersonalizado);
  const tipografia = obtenerTipografia(cliente.tema?.tipografiaId);
  const estiloBorde = obtenerEstiloBorde(cliente.tema?.estiloBorde);
  const textura = obtenerTextura(cliente.tema?.texturaFondo);
  const densidad = obtenerDensidad(cliente.tema?.densidad);
  const variante = varianteOverride || cliente.tema?.variante || 'editorial';
  const contacto = resolverContacto(cliente);
  const notaFormateada = (cliente.reputacion?.puntuacion || 0).toFixed(1).replace('.', ',');
  const resenas = cliente.reputacion?.resenas || 0;
  const attrsExterno = contacto.esExterno ? ' target="_blank" rel="noopener noreferrer"' : '';

  const c = resolverContenido(cliente, pack, contenidoPack, notaFormateada, resenas);
  const sec = resolverSecciones(cliente);
  const claseTextura = `tex-${textura.id}`;
  const attrsSecExterno = c.ctaSecundarioExterno ? ' target="_blank" rel="noopener noreferrer"' : '';

  const heroFile = cliente.assets?.heroFile || 'reformas.jpg';
  const secFile = cliente.assets?.secundariaFile || 'recepcion.jpg';
  const rutaHero = heroSrcOverride || `${baseImagenes}/${heroFile}`;
  const rutaSec = secSrcOverride || `${baseImagenes}/${secFile}`;

  const horarioTexto =
    Array.isArray(cliente.horario) && cliente.horario.length > 0
      ? cliente.horario.join(' · ')
      : 'Consulta disponibilidad y horario';

  const headMeta = generarMetaHead(cliente, {
    modo,
    urlBase,
    baseImagenes,
    rutaRelativa: rutaRelativa ?? (modo === 'demo' ? `/${cliente.slug}/` : '/'),
  });
  const jsonLd = generarJsonLd(cliente, modo);
  const styleBlock = cssInline
    ? `<style>${cssVariables(paleta, tipografia, estiloBorde, densidad)}\n${cssInline}</style>`
    : `<style>${cssVariables(paleta, tipografia, estiloBorde, densidad)}</style>\n  <link rel="stylesheet" href="${baseAssets}/estilos.css" />`;

  const idxFmt = (i) => String(i + 1).padStart(2, '0');

  let bloqueHero = '';
  let bloqueFranja = sec.franja
    ? `<section class="franja-confianza" aria-label="Datos clave">
      <div class="contenedor confianza-grid">
        ${c.metricas
          .slice(0, 3)
          .map(
            (m) => `<div class="dato-item">
          <div class="dato-valor">${escaparHtml(m.valor)}</div>
          <div class="dato-etiqueta">${escaparHtml(m.etiqueta)}</div>
        </div>`,
          )
          .join('\n        ')}
      </div>
    </section>`
    : '';
  let bloqueServicios = '';
  let bloqueSobreOGaleria = '';

  if (variante === 'taller-directo') {
    bloqueHero = `<section class="hero-directo ${claseTextura}">
      <div class="contenedor hero-directo-grid">
        <div class="hero-directo-media">
          <img src="${escaparHtml(rutaHero)}" alt="${escaparHtml(cliente.identidad.nombre)}" loading="eager" />
        </div>
        <div class="hero-directo-ficha">
          <div>
            <p class="eyebrow">${escaparHtml(c.heroMeta)}</p>
            <h1 class="hero-titulo hero-titulo-directo">${escaparHtml(c.heroTitulo)}</h1>
            <p class="hero-subtitulo-directo">${c.heroSubtituloHtml}</p>
          </div>
          <ul class="ficha-lista">
            ${resenas > 0 ? `<li><strong>Valoración:</strong> ${notaFormateada} / 5 (${resenas} reseñas)</li>` : ''}
            ${cliente.contacto.telefono ? `<li><strong>Teléfono:</strong> ${escaparHtml(cliente.contacto.telefono)}</li>` : ''}
            ${cliente.contacto.email ? `<li><strong>Email:</strong> ${escaparHtml(cliente.contacto.email)}</li>` : ''}
            ${cliente.ubicacion.municipio ? `<li><strong>Ubicación:</strong> ${escaparHtml(cliente.ubicacion.municipio)}${cliente.ubicacion.provincia && cliente.ubicacion.provincia !== cliente.ubicacion.municipio ? `, ${escaparHtml(cliente.ubicacion.provincia)}` : ''}</li>` : ''}
          </ul>
          <div class="hero-acciones">
            <a href="${escaparHtml(contacto.href)}" class="btn btn-primario"${attrsExterno}>${escaparHtml(c.ctaPrincipal)}</a>
            <a href="${escaparHtml(c.ctaSecundarioHref)}" class="btn btn-secundario"${attrsSecExterno}>${escaparHtml(c.ctaSecundario)}</a>
          </div>
        </div>
      </div>
    </section>`;

    bloqueServicios = sec.servicios
      ? `<section id="servicios" class="seccion" data-revelar>
      <div class="contenedor">
        <div class="seccion-cabecera">
          <p class="eyebrow">Servicios</p>
          <h2>${escaparHtml(c.serviciosTitulo)}</h2>
          <p>${escaparHtml(c.serviciosSubtitulo)}</p>
        </div>
        <div class="servicios-grid">
          ${c.servicios
            .map(
              (s, i) => `<article class="servicio-card">
            <div class="servicio-num">${idxFmt(i)}</div>
            <h3>${escaparHtml(s.titulo)}</h3>
            <p>${escaparHtml(s.desc)}</p>
          </article>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>`
      : '';

    bloqueSobreOGaleria = sec.sobre
      ? `<section class="seccion seccion-clara" data-revelar>
      <div class="contenedor">
        <div class="seccion-cabecera">
          <p class="eyebrow">Presentación</p>
          <h2>${escaparHtml(c.sobreTitulo)}</h2>
          <p>${escaparHtml(c.sobreTexto)}</p>
        </div>
        <div class="galeria-doble">
          <figure>
            <img src="${escaparHtml(rutaHero)}" alt="${escaparHtml(cliente.identidad.nombre)}" loading="lazy" />
            <figcaption>${escaparHtml(cliente.identidad.categoria)}</figcaption>
          </figure>
          <figure>
            <img src="${escaparHtml(rutaSec)}" alt="Detalle de ${escaparHtml(cliente.identidad.nombre)}" loading="lazy" />
            <figcaption>Así trabajamos en el día a día</figcaption>
          </figure>
        </div>
      </div>
    </section>`
      : '';
  } else if (variante === 'bento-tecnico') {
    bloqueHero = `<section class="hero-bento">
      <div class="contenedor hero-contenido">
        <div>
          <p class="eyebrow">${escaparHtml(c.heroMeta)}</p>
          <h1 class="hero-titulo">${escaparHtml(c.heroTitulo)}</h1>
          <p class="hero-subtitulo">${c.heroSubtituloHtml}</p>
          <div class="hero-acciones">
            <a href="${escaparHtml(contacto.href)}" class="btn btn-primario"${attrsExterno}>${escaparHtml(c.ctaPrincipal)}</a>
            <a href="${escaparHtml(c.ctaSecundarioHref)}" class="btn btn-contorno-claro"${attrsSecExterno}>${escaparHtml(c.ctaSecundario)}</a>
          </div>
        </div>
        <figure class="hero-visual">
          <img class="hero-imagen" src="${escaparHtml(rutaHero)}" alt="${escaparHtml(cliente.identidad.nombre)}" loading="eager" />
        </figure>
      </div>
    </section>`;

    bloqueServicios = sec.servicios
      ? `<section id="servicios" class="seccion ${claseTextura}" data-revelar>
      <div class="contenedor">
        <div class="seccion-cabecera">
          <p class="eyebrow">Propuesta</p>
          <h2>${escaparHtml(c.serviciosTitulo)}</h2>
          <p>${escaparHtml(c.serviciosSubtitulo)}</p>
        </div>
        <div class="servicios-bento">
          ${c.servicios
            .map(
              (s, i) => `<article class="servicio-card${i === 0 ? ' bento-destacado' : ''}">
            <div class="servicio-num">${idxFmt(i)}</div>
            <h3>${escaparHtml(s.titulo)}</h3>
            <p>${escaparHtml(s.desc)}</p>
          </article>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>`
      : '';

    bloqueSobreOGaleria = sec.sobre
      ? `<section class="seccion seccion-clara" data-revelar>
      <div class="contenedor sobre-grid">
        <div class="sobre-media">
          <img class="sobre-imagen" src="${escaparHtml(rutaSec)}" alt="${escaparHtml(cliente.identidad.nombre)}" loading="lazy" />
        </div>
        <div class="sobre-texto">
          <p class="eyebrow">Enfoque</p>
          <h2>${escaparHtml(c.sobreTitulo)}</h2>
          <p>${escaparHtml(c.sobreTexto)}</p>
          <ul class="sobre-puntos">
            ${c.sobrePuntos.map((p) => `<li><span class="sobre-check" aria-hidden="true">→</span><span>${escaparHtml(p)}</span></li>`).join('\n            ')}
          </ul>
        </div>
      </div>
    </section>`
      : '';
  } else if (variante === 'impacto-split') {
    bloqueHero = `<section class="hero-impacto">
      <img class="hero-impacto-fondo" src="${escaparHtml(rutaHero)}" alt="${escaparHtml(cliente.identidad.nombre)}" loading="eager" />
      <div class="hero-impacto-scrim" aria-hidden="true"></div>
      <div class="contenedor">
        <div class="hero-impacto-contenido">
          <p class="eyebrow">${escaparHtml(c.heroMeta)}</p>
          <h1 class="hero-titulo">${escaparHtml(c.heroTitulo)}</h1>
          <p class="hero-subtitulo">${c.heroSubtituloHtml}</p>
          <div class="hero-acciones">
            <a href="${escaparHtml(contacto.href)}" class="btn btn-primario"${attrsExterno}>${escaparHtml(c.ctaPrincipal)}</a>
            <a href="${escaparHtml(c.ctaSecundarioHref)}" class="btn btn-contorno-claro"${attrsSecExterno}>${escaparHtml(c.ctaSecundario)}</a>
          </div>
        </div>
      </div>
      ${
        sec.franja
          ? `<div class="hero-impacto-cinta">
        <div class="contenedor confianza-grid">
          ${c.metricas
            .slice(0, 3)
            .map(
              (m) => `<div class="dato-item">
            <div class="dato-valor">${escaparHtml(m.valor)}</div>
            <div class="dato-etiqueta">${escaparHtml(m.etiqueta)}</div>
          </div>`,
            )
            .join('\n          ')}
        </div>
      </div>`
          : ''
      }
    </section>`;
    bloqueFranja = '';

    bloqueServicios = sec.servicios
      ? `<section id="servicios" class="seccion ${claseTextura}" data-revelar>
      <div class="contenedor">
        <div class="seccion-cabecera">
          <p class="eyebrow">Especialidades</p>
          <h2>${escaparHtml(c.serviciosTitulo)}</h2>
          <p>${escaparHtml(c.serviciosSubtitulo)}</p>
        </div>
        <div class="servicios-grid">
          ${c.servicios
            .map(
              (s, i) => `<article class="servicio-card">
            <div class="servicio-num">${idxFmt(i)}</div>
            <h3>${escaparHtml(s.titulo)}</h3>
            <p>${escaparHtml(s.desc)}</p>
          </article>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>`
      : '';

    bloqueSobreOGaleria = sec.sobre
      ? `<section class="seccion seccion-clara" data-revelar>
      <div class="contenedor sobre-grid">
        <div class="sobre-texto">
          <p class="eyebrow">Sobre nosotros</p>
          <h2>${escaparHtml(c.sobreTitulo)}</h2>
          <p>${escaparHtml(c.sobreTexto)}</p>
          <ul class="sobre-puntos">
            ${c.sobrePuntos.map((p) => `<li><span class="sobre-check" aria-hidden="true">→</span><span>${escaparHtml(p)}</span></li>`).join('\n            ')}
          </ul>
        </div>
        <div class="sobre-media">
          <img class="sobre-imagen" src="${escaparHtml(rutaSec)}" alt="${escaparHtml(cliente.identidad.nombre)}" loading="lazy" />
        </div>
      </div>
    </section>`
      : '';
  } else {
    bloqueHero = `<section class="hero-editorial ${claseTextura}">
      <div class="contenedor">
        <div class="hero-editorial-cabecera">
          <div>
            <p class="eyebrow">${escaparHtml(c.heroMeta)}</p>
            <h1 class="hero-titulo">${escaparHtml(c.heroTitulo)}</h1>
          </div>
          <div class="hero-editorial-aside">
            <p class="hero-subtitulo">${c.heroSubtituloHtml}</p>
            <div class="hero-acciones">
              <a href="${escaparHtml(contacto.href)}" class="btn btn-primario"${attrsExterno}>${escaparHtml(c.ctaPrincipal)}</a>
              <a href="${escaparHtml(c.ctaSecundarioHref)}" class="btn btn-secundario"${attrsSecExterno}>${escaparHtml(c.ctaSecundario)}</a>
            </div>
          </div>
        </div>
        <div class="hero-editorial-visual">
          <img src="${escaparHtml(rutaHero)}" alt="${escaparHtml(cliente.identidad.nombre)}" loading="eager" />
        </div>
      </div>
    </section>`;

    bloqueSobreOGaleria = sec.sobre
      ? `<section class="seccion seccion-clara" data-revelar>
      <div class="contenedor sobre-grid">
        <div class="sobre-media">
          <img class="sobre-imagen" src="${escaparHtml(rutaSec)}" alt="${escaparHtml(cliente.identidad.nombre)}" loading="lazy" />
        </div>
        <div class="sobre-texto">
          <p class="eyebrow">Nosotros</p>
          <h2>${escaparHtml(c.sobreTitulo)}</h2>
          <p>${escaparHtml(c.sobreTexto)}</p>
          <ul class="sobre-puntos">
            ${c.sobrePuntos.map((p) => `<li><span class="sobre-check" aria-hidden="true">→</span><span>${escaparHtml(p)}</span></li>`).join('\n            ')}
          </ul>
        </div>
      </div>
    </section>`
      : '';

    bloqueServicios = sec.servicios
      ? `<section id="servicios" class="seccion" data-revelar>
      <div class="contenedor">
        <div class="seccion-cabecera">
          <p class="eyebrow">Servicios</p>
          <h2>${escaparHtml(c.serviciosTitulo)}</h2>
          <p>${escaparHtml(c.serviciosSubtitulo)}</p>
        </div>
        <div class="servicios-lista">
          ${c.servicios
            .map(
              (s, i) => `<article class="servicio-fila">
            <div class="servicio-num">${idxFmt(i)}</div>
            <h3>${escaparHtml(s.titulo)}</h3>
            <p>${escaparHtml(s.desc)}</p>
          </article>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>`
      : '';
  }

  const bloqueTarifas = sec.tarifas
    ? renderSeccionTarifas(c.tarifasTitulo, c.tarifasSubtitulo, c.tarifas, contacto, attrsExterno, c.ctaPrincipal)
    : '';
  const bloqueGaleria = sec.galeria
    ? renderSeccionGaleria(c.galeriaTitulo, c.galeriaSubtitulo, c.galeria, baseImagenes, rutaHero, rutaSec, heroFile, secFile)
    : '';
  const bloqueProceso = sec.proceso
    ? renderSeccionProceso(c.procesoTitulo, c.procesoSubtitulo, c.pasos)
    : '';
  const bloqueTestimonios = sec.testimonios
    ? renderSeccionTestimonios(c.testimoniosTitulo, c.testimonios)
    : '';
  const bloqueFaq = sec.faq ? renderSeccionFaq(c.faqTitulo, c.faqs) : '';
  const bloqueCtaFinal = sec.ctaFinal
    ? renderSeccionCtaFinal(c, contacto, attrsExterno, variante === 'impacto-split')
    : '';
  const bloqueContacto = sec.contacto
    ? `<section id="contacto" class="seccion" data-revelar>
      <div class="contenedor">
        <div class="contacto-caja">
          <div>
            <p class="eyebrow">Contacto</p>
            <h2>${escaparHtml(c.contactoTitulo)}</h2>
            <p class="contacto-texto">${escaparHtml(c.contactoTexto)}</p>
            <ul class="contacto-datos">
              ${cliente.contacto.telefono ? `<li><strong>Teléfono:</strong> ${escaparHtml(cliente.contacto.telefono)}</li>` : ''}
              ${cliente.contacto.email ? `<li><strong>Email:</strong> ${escaparHtml(cliente.contacto.email)}</li>` : ''}
              ${cliente.ubicacion.direccion || cliente.ubicacion.municipio ? `<li><strong>Ubicación:</strong> ${escaparHtml(cliente.ubicacion.direccion || `${cliente.ubicacion.municipio}${cliente.ubicacion.provincia && cliente.ubicacion.provincia !== cliente.ubicacion.municipio ? ` (${cliente.ubicacion.provincia})` : ''}`)}</li>` : ''}
              <li><strong>Horario:</strong> ${escaparHtml(horarioTexto)}</li>
            </ul>
          </div>
          <div class="contacto-acciones">
            <a href="${escaparHtml(contacto.href)}" class="btn btn-primario"${attrsExterno}>${escaparHtml(c.ctaPrincipal)}</a>
            ${cliente.ubicacion.urlMaps ? `<a href="${escaparHtml(cliente.ubicacion.urlMaps)}" class="btn btn-secundario" target="_blank" rel="noopener noreferrer">Ver en Google Maps</a>` : ''}
          </div>
        </div>
      </div>
    </section>`
    : '';

  let seccionesMain = [];
  if (variante === 'taller-directo') {
    seccionesMain = [
      bloqueHero,
      bloqueFranja,
      bloqueServicios,
      bloqueGaleria || bloqueSobreOGaleria,
      bloqueTarifas,
      bloqueProceso,
      bloqueContacto,
      bloqueTestimonios,
      bloqueFaq,
      bloqueCtaFinal,
    ];
  } else if (variante === 'bento-tecnico') {
    seccionesMain = [
      bloqueHero,
      bloqueFranja,
      bloqueServicios,
      bloqueTarifas,
      bloqueSobreOGaleria,
      bloqueGaleria,
      bloqueProceso,
      bloqueTestimonios,
      bloqueFaq,
      bloqueCtaFinal,
      bloqueContacto,
    ];
  } else if (variante === 'impacto-split') {
    seccionesMain = [
      bloqueHero,
      bloqueServicios,
      bloqueSobreOGaleria,
      bloqueGaleria,
      bloqueTarifas,
      bloqueTestimonios,
      bloqueProceso,
      bloqueCtaFinal,
      bloqueFaq,
      bloqueContacto,
    ];
  } else {
    seccionesMain = [
      bloqueHero,
      bloqueFranja,
      bloqueSobreOGaleria,
      bloqueServicios,
      bloqueGaleria,
      bloqueTarifas,
      bloqueProceso,
      bloqueTestimonios,
      bloqueFaq,
      bloqueCtaFinal,
      bloqueContacto,
    ];
  }

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${headMeta}
  ${linkFuentesGoogle(tipografia)}
  ${styleBlock}
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body data-variante="${escaparHtml(variante)}">
  <div class="progreso-scroll" aria-hidden="true"></div>
  ${modo === 'demo' ? `<div class="aviso-demo">Vista previa (noindex) de <strong>${escaparHtml(cliente.identidad.nombre)}</strong> — revisa textos y datos antes de publicar.</div>` : ''}

  <header class="cabecera">
    <div class="contenedor cabecera-interior">
      <a href="./" class="marca">
        <span>${escaparHtml(cliente.identidad.nombre)}</span>
      </a>
      <nav class="nav" aria-label="Navegación principal">
        ${sec.servicios ? '<a href="#servicios">Servicios</a>' : ''}
        ${sec.tarifas ? '<a href="#tarifas">Tarifas</a>' : ''}
        ${sec.galeria ? '<a href="#galeria">Galería</a>' : ''}
        ${sec.testimonios ? '<a href="#opiniones">Opiniones</a>' : ''}
        ${sec.faq ? '<a href="#faq">Dudas</a>' : ''}
        ${sec.contacto ? '<a href="#contacto">Contacto</a>' : ''}
      </nav>
      <a href="${escaparHtml(contacto.href)}" class="btn btn-primario cabecera-cta"${attrsExterno}>${escaparHtml(c.ctaPrincipal)}</a>
      <details class="menu-movil">
        <summary aria-label="Abrir menú de navegación">
          <span class="icono-abrir" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
          </span>
          <span class="icono-cerrar" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
          </span>
          <span>Menú</span>
        </summary>
        <nav class="menu-movil-panel" aria-label="Menú móvil">
          ${sec.servicios ? '<a href="#servicios">Servicios</a>' : ''}
          ${sec.tarifas ? '<a href="#tarifas">Tarifas</a>' : ''}
          ${sec.galeria ? '<a href="#galeria">Galería</a>' : ''}
          ${sec.testimonios ? '<a href="#opiniones">Opiniones</a>' : ''}
          ${sec.faq ? '<a href="#faq">Dudas</a>' : ''}
          ${sec.contacto ? '<a href="#contacto">Contacto</a>' : ''}
          <a href="./aviso-legal.html">Aviso legal</a>
          <a href="${escaparHtml(contacto.href)}" class="btn btn-primario menu-movil-cta"${attrsExterno}>${escaparHtml(c.ctaPrincipal)}</a>
        </nav>
      </details>
    </div>
  </header>

  <main>
    ${seccionesMain.filter(Boolean).join('\n    ')}
  </main>

  ${renderFooter(cliente, c, sec)}

  ${sec.flotante ? `<a href="${escaparHtml(contacto.href)}" class="fab-contacto fab-${contacto.metodo}" aria-label="Contactar por ${contacto.etiqueta}"${attrsExterno}>${iconoFab(contacto.metodo)}</a>` : ''}
  ${cssInline ? '' : `<script src="${baseAssets}/app.js" defer></script>`}
</body>
</html>
`;
}

export function renderPaginaLegal(cliente, tipo, opciones = {}) {
  const {
    modo = 'demo',
    urlBase = '',
    baseAssets = '/shared',
    baseImagenes = `${baseAssets}/imagenes`,
    cssInline = '',
    rutaRelativa,
  } = opciones;
  const paleta = obtenerPaleta(cliente.tema?.paletaId, cliente.tema?.acentoPersonalizado);
  const tipografia = obtenerTipografia(cliente.tema?.tipografiaId);
  const estiloBorde = obtenerEstiloBorde(cliente.tema?.estiloBorde);
  const densidad = obtenerDensidad(cliente.tema?.densidad);

  let titulo = `Aviso legal — ${cliente.identidad.nombre}`;
  let cuerpo = '';
  if (tipo === 'privacidad') {
    titulo = `Política de privacidad — ${cliente.identidad.nombre}`;
    cuerpo = generarPoliticaPrivacidad(cliente, modo);
  } else if (tipo === 'cookies') {
    titulo = `Política de cookies — ${cliente.identidad.nombre}`;
    cuerpo = generarPoliticaCookies(cliente);
  } else {
    cuerpo = generarAvisoLegal(cliente, modo);
  }

  const headMeta = generarMetaHead(cliente, {
    modo,
    urlBase,
    baseImagenes,
    tituloPagina: titulo,
    rutaRelativa: rutaRelativa ?? (modo === 'demo' ? `/${cliente.slug}/${tipo}.html` : `/${tipo}.html`),
  });
  const styleBlock = cssInline
    ? `<style>${cssVariables(paleta, tipografia, estiloBorde, densidad)}\n${cssInline}</style>`
    : `<style>${cssVariables(paleta, tipografia, estiloBorde, densidad)}</style>\n  <link rel="stylesheet" href="${baseAssets}/estilos.css" />`;

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${headMeta}
  ${linkFuentesGoogle(tipografia)}
  ${styleBlock}
</head>
<body>
  <header class="cabecera">
    <div class="contenedor cabecera-interior cabecera-legal">
      <a href="./" class="marca">
        <span>${escaparHtml(cliente.identidad.nombre)}</span>
      </a>
      <a href="./" class="btn btn-secundario">Volver al inicio</a>
    </div>
  </header>
  <main class="contenedor pagina-legal">${cuerpo}</main>
  ${renderFooter(cliente, { pieLema: cliente.identidad.categoria }, { servicios: false, testimonios: false, faq: false, contacto: false })}
</body>
</html>
`;
}

export function renderPagina404(cliente, opciones = {}) {
  const { baseAssets = '/shared', cssInline = '' } = opciones;
  const paleta = obtenerPaleta(cliente?.tema?.paletaId || 'acero-azul', cliente?.tema?.acentoPersonalizado);
  const tipografia = obtenerTipografia(cliente?.tema?.tipografiaId);
  const estiloBorde = obtenerEstiloBorde(cliente?.tema?.estiloBorde);
  const densidad = obtenerDensidad(cliente?.tema?.densidad);
  const nombre = cliente?.identidad?.nombre || 'Vista no disponible';
  const styleBlock = cssInline
    ? `<style>${cssVariables(paleta, tipografia, estiloBorde, densidad)}\n${cssInline}</style>`
    : `<style>${cssVariables(paleta, tipografia, estiloBorde, densidad)}</style>\n  <link rel="stylesheet" href="${baseAssets}/estilos.css" />`;

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Página no encontrada — ${escaparHtml(nombre)}</title>
  <meta name="robots" content="noindex, nofollow" />
  ${linkFuentesGoogle(tipografia)}
  ${styleBlock}
</head>
<body>
  <header class="cabecera">
    <div class="contenedor cabecera-interior cabecera-legal">
      <span class="marca">
        <span>${escaparHtml(nombre)}</span>
      </span>
      ${cliente ? '<a href="./" class="btn btn-secundario">Volver al inicio</a>' : ''}
    </div>
  </header>
  <main class="contenedor pagina-404">
    <h1>Página no encontrada (404)</h1>
    <p>${cliente ? 'El enlace que has abierto no existe o ha cambiado.' : 'La ruta solicitada no corresponde a ninguna vista activa.'}</p>
    ${cliente ? '<p><a href="./" class="btn btn-primario">Ir a la página principal</a></p>' : ''}
  </main>
</body>
</html>
`;
}
