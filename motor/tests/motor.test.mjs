import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clasificarTelefono,
  crearSitioManual,
  fusionarClientes,
  limpiarNombreComercial,
  normalizarRegistros,
  parseCSV,
  parseTextoEstructurado,
} from '../src/lib/normalizar.mjs';
import {
  DENSIDADES,
  ESTILOS_BORDE,
  PALETAS,
  TEXTURAS_FONDO,
  TIPOGRAFIAS,
  auditarPaleta,
  obtenerPaleta,
} from '../src/lib/tema.mjs';
import { esUrlInstagramValida, validarCliente } from '../src/lib/validar-datos.mjs';
import { aplicarOverrideCli, aplicarOverrideCliente, esSlugReservado } from '../src/lib/override.mjs';
import { renderPaginaInicio, renderPaginaLegal } from '../src/templates/taller.mjs';

test('parseCSV maneja comillas escapadas, BOM y comas decimales', () => {
  const raw = '\uFEFFUrl,Puntuación,Nombre\nhttps://maps.test,"4,9","TALLER ""EL MOTOR"", S.L."';
  const rows = parseCSV(raw);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].Puntuación, '4,9');
  assert.equal(rows[0].Nombre, 'TALLER "EL MOTOR", S.L.');
});

test('limpiarNombreComercial normaliza mayúsculas parciales y conserva siglas', () => {
  const r1 = limpiarNombreComercial('Taller C.A. AUTO SPORT, S.L.U.');
  assert.equal(r1.nombreVisible, 'Taller C.A. Auto Sport');

  const r2 = limpiarNombreComercial('TALLERES ARENILLAS s.l.');
  assert.equal(r2.nombreVisible, 'Talleres Arenillas');

  const r3 = limpiarNombreComercial('GTR MOTOR ZGZ');
  assert.equal(r3.nombreVisible, 'GTR Motor ZGZ');
});

test('clasificarTelefono separa móviles españoles de fijos', () => {
  const movil = clasificarTelefono('+34 669 95 63 47');
  assert.equal(movil.esMovil, true);
  assert.equal(movil.metodoPrincipal, 'whatsapp');
  assert.equal(movil.whatsappNumero, '34669956347');

  const fijo = clasificarTelefono('+34 976 54 72 96');
  assert.equal(fijo.esMovil, false);
  assert.equal(fijo.metodoPrincipal, 'telefono');
});

test('normalizarRegistros detecta multi-sector (incluido negocio) y no incluye bloque CRM', () => {
  const { clientes, resumen } = normalizarRegistros(
    [
      { Nombre: 'Peluquería Brisa', Categoría: 'Peluquería', Teléfono: '+34 611 22 33 44', Puntuación: '4,9', Reseñas: '90', Municipio: 'Zaragoza', Provincia: 'Zaragoza', Url: 'https://maps/?query_place_id=P1' },
      { Nombre: 'Reformas Ebro', Categoría: 'Fontanería y reformas', Teléfono: '+34 976 11 22 33', Puntuación: '4,8', Reseñas: '50', Municipio: '', Provincia: 'Huesca', Website: 'https://ebro.es', Url: 'https://maps/?query_place_id=R1' },
      { Nombre: 'Clínica Norte', Categoría: 'Clínica dental', Teléfono: '+34 910 22 33 44', Municipio: 'Madrid', Provincia: 'Madrid', Url: 'https://maps/?query_place_id=N1' },
    ],
    { campana: 'test-multi' },
  );
  assert.equal(resumen.totalUnicos, 3);
  assert.equal(resumen.conWebDetectados, 1);
  const pelu = clientes.find((c) => c.identidad.nombre === 'Peluquería Brisa');
  const ref = clientes.find((c) => c.identidad.nombre === 'Reformas Ebro');
  const clinica = clientes.find((c) => c.identidad.nombre === 'Clínica Norte');
  assert.equal(pelu.identidad.sector, 'peluqueria');
  assert.equal(ref.identidad.sector, 'reformas');
  assert.equal(clinica.identidad.sector, 'negocio');
  assert.equal(ref.ubicacion.municipio, 'Huesca');
  assert.equal('crm' in pelu, false);
});

test('fusionarClientes añade nuevos y evita duplicados por placeId', () => {
  const loteA = normalizarRegistros([
    { Nombre: 'Taller A', Teléfono: '+34 600 00 00 01', Url: 'https://maps/?query_place_id=ID_1' },
  ]).clientes;
  const loteB = normalizarRegistros([
    { Nombre: 'Taller A Repe', Teléfono: '+34 600 00 00 01', Url: 'https://maps/?query_place_id=ID_1' },
    { Nombre: 'Taller B', Teléfono: '+34 600 00 00 02', Url: 'https://maps/?query_place_id=ID_2' },
  ]).clientes;

  const fusion = fusionarClientes(loteA, loteB);
  assert.equal(fusion.anadidos, 1);
  assert.equal(fusion.duplicadosSaltados, 1);
  assert.equal(fusion.clientes.length, 2);
});

test('validarCliente rechaza placeholders de Instagram y exige campos prod', () => {
  assert.equal(esUrlInstagramValida('https://instagram.com/...'), false);
  assert.equal(esUrlInstagramValida('https://instagram.com/taller.aragon'), true);

  const cliente = normalizarRegistros([
    { Nombre: 'Taller Prueba', Teléfono: '+34 976 00 00 01', Url: 'https://maps/?query_place_id=VAL_1' },
  ]).clientes[0];

  assert.equal(validarCliente(cliente, 'demo').valido, true);
  assert.equal(validarCliente(cliente, 'prod').valido, false);
});

test('las 10 paletas cumplen WCAG AA >= 4.5:1 y existen tipografías, bordes, texturas y densidades', () => {
  assert.equal(Object.keys(PALETAS).length, 10);
  assert.equal(Object.keys(TIPOGRAFIAS).length, 6);
  assert.equal(Object.keys(ESTILOS_BORDE).length, 3);
  assert.equal(Object.keys(TEXTURAS_FONDO).length, 4);
  assert.equal(Object.keys(DENSIDADES).length, 3);
  for (const paleta of Object.values(PALETAS)) {
    for (const par of auditarPaleta(paleta)) {
      assert.equal(par.cumpleAA, true, `${paleta.id} -> ${par.nombre} (${par.ratio})`);
    }
  }
  const acentoClaro = obtenerPaleta('acero-azul', '#FACC15');
  assert.equal(acentoClaro.textoSobreAcento, '#0F172A');
  const acentoOscuro = obtenerPaleta('acero-azul', '#1D4ED8');
  assert.equal(acentoOscuro.textoSobreAcento, '#FFFFFF');
});

test('crearSitioManual y parseTextoEstructurado generan sitios completos en segundos', () => {
  const manual = crearSitioManual({
    nombre: 'Estudio Vega',
    sector: 'negocio',
    categoria: 'Estudio de diseño',
    municipio: 'Valencia',
    telefono: '+34 622 33 44 55',
    tipografiaId: 'fraunces-dm',
    estiloBorde: 'recto',
    variante: 'impacto-split',
  });
  assert.equal(manual.identidad.sector, 'negocio');
  assert.equal(manual.tema.tipografiaId, 'fraunces-dm');
  assert.equal(manual.tema.estiloBorde, 'recto');
  assert.equal(manual.tema.variante, 'impacto-split');

  const desdeTexto = parseTextoEstructurado(`
Nombre: Barbería Kora
Sector: peluqueria
Ciudad: Bilbao
Teléfono: +34 633 11 22 33
Servicios: Corte degradado, Ritual de barba, Diseño facial
Lema: Precisión y estilo sin esperas.
  `);
  assert.equal(desdeTexto.identidad.nombre, 'Barbería Kora');
  assert.equal(desdeTexto.identidad.sector, 'peluqueria');
  assert.equal(desdeTexto.ubicacion.municipio, 'Bilbao');
  assert.equal(desdeTexto.contenido.servicios.length, 3);
  assert.equal(desdeTexto.contenido.heroSubtitulo, 'Precisión y estilo sin esperas.');
});

test('plantillas v4 soportan impacto-split, contenido editable y secciones activables', () => {
  const sitio = crearSitioManual({
    nombre: 'Salón Brisa',
    sector: 'peluqueria',
    categoria: 'Peluquería',
    municipio: 'Sevilla',
    telefono: '+34 611 22 33 44',
    variante: 'impacto-split',
    heroTitulo: 'Tu cabello, a tu ritmo',
    servicios: [{ titulo: 'Color botánico', desc: 'Tonos suaves y duraderos.' }],
  });
  sitio.secciones = { mostrarFaq: false, mostrarProceso: false };
  sitio.seo.titulo = 'Salón Brisa Sevilla | Coloración';

  const inicio = renderPaginaInicio(sitio, { modo: 'demo' });
  const cookies = renderPaginaLegal(sitio, 'cookies', { modo: 'demo' });
  const priv = renderPaginaLegal(sitio, 'privacidad', { modo: 'demo' });

  assert.ok(inicio.includes('class="hero-impacto"'));
  assert.ok(inicio.includes('Tu cabello, a tu ritmo'));
  assert.ok(inicio.includes('Color botánico'));
  assert.ok(inicio.includes('<title>Salón Brisa Sevilla | Coloración</title>'));
  assert.ok(inicio.includes('theme-color'));
  assert.ok(inicio.includes('"@type": "HairSalon"'));
  assert.ok(!inicio.includes('id="faq"'));
  assert.ok(!inicio.includes('Cómo trabajamos'));
  assert.ok(inicio.includes('./cookies.html'));
  assert.ok(cookies.includes('Política de cookies'));
  assert.ok(priv.includes('Meta Platforms'));
  assert.ok(inicio.includes('class="menu-movil"'));
  assert.ok(!inicio.includes('0,0 estrellas'));

  const reformaSinResenas = crearSitioManual({
    nombre: 'Obras y Reformas Norte',
    sector: 'reformas',
    categoria: 'Reformas integrales',
    municipio: 'Bilbao',
    telefono: '+34 611 22 33 44',
    variante: 'impacto-split',
  });
  const htmlReforma = renderPaginaInicio(reformaSinResenas, { modo: 'demo' });
  assert.ok(!htmlReforma.includes('0,0 estrellas'));
  assert.ok(!htmlReforma.includes('0 reseñas'));
});

test('plantillas v5 soportan modo oscuro, texturas, densidad, métricas, testimonios y CTA final agnóstico', () => {
  const sitio = crearSitioManual({
    nombre: 'Estudio Koma',
    sector: 'negocio',
    categoria: 'Diseño digital',
    municipio: 'Madrid',
    telefono: '+34 611 22 33 44',
    variante: 'bento-tecnico',
    paletaId: 'obsidiana-lima',
    tipografiaId: 'space-inter',
    texturaFondo: 'rejilla',
    densidad: 'amplia',
    metricas: [{ valor: '48h', etiqueta: 'Respuesta media' }],
    testimonios: [{ autor: 'Elena Ruiz', rol: 'Fundadora', texto: 'Resultado impecable desde el primer día.' }],
    ctaFinalTitulo: 'Hablemos de tu próximo proyecto',
    pieLema: 'Diseño digital sin rodeos.',
  });
  sitio.secciones = { mostrarTestimonios: true, mostrarCtaFinal: true };

  const html = renderPaginaInicio(sitio, { modo: 'demo' });
  assert.ok(html.includes('tex-rejilla'));
  assert.ok(html.includes('#09090B'));
  assert.ok(html.includes('#A3E635'));
  assert.ok(html.includes('48h'));
  assert.ok(html.includes('Respuesta media'));
  assert.ok(html.includes('Elena Ruiz'));
  assert.ok(html.includes('Hablemos de tu próximo proyecto'));
  assert.ok(html.includes('Diseño digital sin rodeos.'));
  assert.ok(html.includes('class="progreso-scroll"'));
  assert.ok(html.includes('class="cta-final"'));
});

test('crearSitioManual respeta slug personalizado para rutas /web-1', () => {
  const sitio = crearSitioManual({
    nombre: 'Mi Primera Web',
    slug: 'web-1',
    municipio: 'Madrid',
    telefono: '+34 611 22 33 44',
  });
  assert.equal(sitio.slug, 'web-1');
});

test('auditarPaleta detecta acentos ilegibles sobre fondo claro', () => {
  const paletaMala = obtenerPaleta('acero-azul', '#FACC15');
  const chequeos = auditarPaleta(paletaMala);
  const sobreFondo = chequeos.find((c) => c.nombre.includes('Acento sobre fondo'));
  assert.ok(sobreFondo);
  assert.equal(sobreFondo.cumpleAA, false);
});

test('override.mjs unifica slugs reservados y overrides planos/CLI', () => {
  assert.equal(esSlugReservado('sw.js'), true);
  assert.equal(esSlugReservado('manifest.webmanifest'), true);
  assert.equal(esSlugReservado('shared'), true);
  assert.equal(esSlugReservado('mi-cliente'), false);

  const base = crearSitioManual({
    nombre: 'Taller Test',
    slug: 'taller-test',
    municipio: 'Zaragoza',
    telefono: '+34 976 00 11 22',
  });
  const plano = aplicarOverrideCliente(base, {
    modo: 'prod',
    override: {
      telefono: '+34 612 34 56 78',
      horario: 'L-V 09:00-18:00\nSáb 10:00-14:00',
      secciones: { mostrarFaq: false },
      contenido: { heroTitulo: 'Título editado' },
    },
  });
  assert.equal(plano.contacto.esMovil, true);
  assert.equal(plano.contacto.metodoPrincipal, 'whatsapp');
  assert.equal(plano.contacto.whatsapp.numero, '34612345678');
  assert.equal(plano.horario.length, 2);
  assert.equal(plano.secciones.mostrarFaq, false);
  assert.equal(plano.contenido.heroTitulo, 'Título editado');

  const cli = aplicarOverrideCli(base, {
    contacto: { telefono: '+34 699 88 77 66' },
    horario: ['L-V 08:00-16:00'],
    secciones: { mostrarProceso: false },
    contenido: { pieLema: 'Lema CLI' },
  });
  assert.equal(cli.contacto.metodoPrincipal, 'whatsapp');
  assert.equal(cli.contacto.whatsapp.numero, '34699887766');
  assert.equal(cli.secciones.mostrarProceso, false);
  assert.equal(cli.contenido.pieLema, 'Lema CLI');
});

test('modo prod con rutaRelativa emite canonical y og:url correctos en /<slug>/', () => {
  const sitio = crearSitioManual({
    nombre: 'Estudio Delta',
    slug: 'estudio-delta',
    municipio: 'Madrid',
    telefono: '+34 611 22 33 44',
  });
  const html = renderPaginaInicio(sitio, {
    modo: 'prod',
    urlBase: 'https://generador-webs-adam.pages.dev',
    rutaRelativa: '/estudio-delta/',
  });
  const legal = renderPaginaLegal(sitio, 'privacidad', {
    modo: 'prod',
    urlBase: 'https://generador-webs-adam.pages.dev',
    rutaRelativa: '/estudio-delta/privacidad.html',
  });
  assert.ok(html.includes('<link rel="canonical" href="https://generador-webs-adam.pages.dev/estudio-delta/" />'));
  assert.ok(html.includes('<meta property="og:url" content="https://generador-webs-adam.pages.dev/estudio-delta/" />'));
  assert.ok(legal.includes('<link rel="canonical" href="https://generador-webs-adam.pages.dev/estudio-delta/privacidad.html" />'));
});


