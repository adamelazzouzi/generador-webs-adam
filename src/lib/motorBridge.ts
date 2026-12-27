import appJs from '../../motor/src/shared/app.js?raw';
import estilosCss from '../../motor/src/shared/estilos.css?raw';
import {
  crearSitioManual,
  fusionarClientes,
  normalizarRegistros,
  parseCSV,
  parseTextoEstructurado,
} from '../../motor/src/lib/normalizar.mjs';
import { generarJsonLd, generarMetaHead } from '../../motor/src/lib/seo.mjs';
import { auditarPaleta, obtenerPaleta } from '../../motor/src/lib/tema.mjs';
import { obtenerContenidoPack, obtenerPack } from '../../motor/src/packs/index.mjs';
import { renderPagina404, renderPaginaInicio, renderPaginaLegal } from '../../motor/src/templates/taller.mjs';
import type {
  Cliente,
  ClienteOverride,
  ClientesBundle,
  PaletaId,
  SectorId,
  VarianteId,
} from '../types';
import { dataUrlABytes } from './imageOptimizer';
import { construirZipBlob, type ZipEntryInput } from './zipBuilder';

export const IMAGEN_MAP: Record<string, string> = {
  'mecanica.jpg': '/src/assets/images/taller_mecanica_hero_1798356422221.jpg',
  'mecanica-diagnosis.jpg': '/src/assets/images/taller_mecanica_diagnosis_1798357471036.jpg',
  'mecanica-alineacion.jpg': '/src/assets/images/taller_mecanica_alineacion_1798357471031.jpg',
  'mecanica-detalle.jpg': '/src/assets/images/taller_mecanica_detalle_1798357471466.jpg',
  'recepcion.jpg': '/src/assets/images/taller_recepcion_1798357471218.jpg',
  'chapa-pintura.jpg': '/src/assets/images/taller_chapa_hero_1798356422546.jpg',
  'motos.jpg': '/src/assets/images/taller_motos_hero_1798356422817.jpg',
  'camiones.jpg': '/src/assets/images/taller_camiones_hero_1798356422401.jpg',
  'peluqueria.jpg': '/src/assets/images/peluqueria_hero_1798358603446.jpg',
  'peluqueria-detalle.jpg': '/src/assets/images/peluqueria_detalle_1798358604384.jpg',
  'reformas.jpg': '/src/assets/images/reformas_hero_1798358604433.jpg',
  'reformas-detalle.jpg': '/src/assets/images/reformas_detalle_1798358604948.jpg',
};

export const ETIQUETAS_IMAGEN: Record<string, string> = {
  'mecanica.jpg': 'Taller mecánica',
  'mecanica-diagnosis.jpg': 'Diagnosis',
  'mecanica-alineacion.jpg': 'Alineación',
  'mecanica-detalle.jpg': 'Detalle técnico',
  'recepcion.jpg': 'Recepción',
  'chapa-pintura.jpg': 'Chapa y pintura',
  'motos.jpg': 'Taller motos',
  'camiones.jpg': 'Industriales',
  'peluqueria.jpg': 'Salón principal',
  'peluqueria-detalle.jpg': 'Estética detalle',
  'reformas.jpg': 'Reforma interior',
  'reformas-detalle.jpg': 'Acabados y oficio',
};

export type PaginaPreview = 'inicio' | 'aviso-legal' | 'privacidad' | 'cookies' | '404';

export function crearOverrideVacio(cliente: Cliente): ClienteOverride {
  return {
    razonSocial: cliente.legal.razonSocial || '',
    identificadorFiscal: cliente.legal.identificadorFiscal || '',
    direccion: cliente.ubicacion.direccion || '',
    codigoPostal: cliente.ubicacion.codigoPostal || '',
    email: cliente.contacto.email || '',
    horario: cliente.horario.join('\n'),
    dominio: cliente.seo.dominio || '',
    seoTitulo: cliente.seo.titulo || '',
    seoDescripcion: cliente.seo.descripcion || '',
    paletaId: cliente.tema.paletaId,
    variante: cliente.tema.variante || 'editorial',
    tipografiaId: cliente.tema.tipografiaId || 'jakarta-dm',
    estiloBorde: cliente.tema.estiloBorde || 'suave',
    texturaFondo: cliente.tema.texturaFondo || 'atmosfera',
    densidad: cliente.tema.densidad || 'equilibrada',
    acentoPersonalizado: cliente.tema.acentoPersonalizado || '',
    heroFile: cliente.assets.heroFile,
    secundariaFile: cliente.assets.secundariaFile,
    contenido: cliente.contenido ? { ...cliente.contenido } : undefined,
    secciones: cliente.secciones ? { ...cliente.secciones } : undefined,
  };
}

export function aplicarOverrideEnCliente(
  cliente: Cliente,
  opciones: {
    modo: 'demo' | 'prod';
    paletaId?: PaletaId;
    variante?: VarianteId;
    override?: ClienteOverride;
  },
): Cliente {
  const ov = opciones.override;
  const horario = ov?.horario
    ? ov.horario
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
    : cliente.horario;

  const telefono = ov?.telefono !== undefined ? ov.telefono.trim() : cliente.contacto.telefono;
  const compacto = telefono.replace(/[\s\-().]+/g, '');
  const esMovil = /^(\+34|0034)?[67]\d{8}$/.test(compacto);
  const soloDigitos = compacto.replace(/\D/g, '');
  const whatsappNumero = esMovil
    ? soloDigitos.startsWith('34')
      ? soloDigitos
      : `34${soloDigitos.slice(-9)}`
    : '';
  const igUrl = ov?.instagramUrl !== undefined ? ov.instagramUrl.trim() : cliente.contacto.instagram.url;
  const igUsuario = ov?.instagramUsuario !== undefined ? ov.instagramUsuario.trim() : cliente.contacto.instagram.usuario;

  const heroFile = ov?.heroFile || cliente.assets.heroFile || 'mecanica.jpg';
  const secundariaFile = ov?.secundariaFile || cliente.assets.secundariaFile || 'recepcion.jpg';

  return {
    ...cliente,
    modo: opciones.modo,
    identidad: {
      ...cliente.identidad,
      nombre: ov?.nombre?.trim() || cliente.identidad.nombre,
      categoria: ov?.categoria?.trim() || cliente.identidad.categoria,
    },
    tema: {
      paletaId: opciones.paletaId || ov?.paletaId || cliente.tema.paletaId,
      variante: opciones.variante || ov?.variante || cliente.tema.variante || 'editorial',
      tipografiaId: ov?.tipografiaId || cliente.tema.tipografiaId || 'jakarta-dm',
      estiloBorde: ov?.estiloBorde || cliente.tema.estiloBorde || 'suave',
      texturaFondo: ov?.texturaFondo || cliente.tema.texturaFondo || 'atmosfera',
      densidad: ov?.densidad || cliente.tema.densidad || 'equilibrada',
      acentoPersonalizado:
        ov?.acentoPersonalizado !== undefined
          ? ov.acentoPersonalizado
          : cliente.tema.acentoPersonalizado || '',
    },
    ubicacion: {
      ...cliente.ubicacion,
      municipio: ov?.municipio?.trim() || cliente.ubicacion.municipio,
      provincia: ov?.provincia?.trim() || cliente.ubicacion.provincia,
      direccion: ov?.direccion !== undefined ? ov.direccion.trim() : cliente.ubicacion.direccion,
      codigoPostal: ov?.codigoPostal !== undefined ? ov.codigoPostal.trim() : cliente.ubicacion.codigoPostal,
      urlMaps: ov?.urlMaps !== undefined ? ov.urlMaps.trim() : cliente.ubicacion.urlMaps,
    },
    contacto: {
      ...cliente.contacto,
      telefono,
      esMovil,
      metodoPrincipal: esMovil ? 'whatsapp' : igUrl ? 'instagram' : 'telefono',
      email: ov?.email !== undefined ? ov.email.trim() : cliente.contacto.email,
      whatsapp: {
        ...cliente.contacto.whatsapp,
        numero: whatsappNumero,
      },
      instagram: {
        usuario: igUsuario,
        url: igUrl,
      },
    },
    horario,
    contenido: ov?.contenido
      ? {
          ...(cliente.contenido || {}),
          ...ov.contenido,
        }
      : cliente.contenido,
    secciones: ov?.secciones
      ? {
          ...(cliente.secciones || {}),
          ...ov.secciones,
        }
      : cliente.secciones,
    legal: {
      razonSocial: ov?.razonSocial !== undefined ? ov.razonSocial.trim() : cliente.legal.razonSocial,
      identificadorFiscal:
        ov?.identificadorFiscal !== undefined
          ? ov.identificadorFiscal.trim()
          : cliente.legal.identificadorFiscal,
    },
    seo: {
      titulo: ov?.seoTitulo !== undefined ? ov.seoTitulo.trim() : cliente.seo.titulo || '',
      dominio: ov?.dominio !== undefined ? ov.dominio.trim() : cliente.seo.dominio,
      descripcion:
        ov?.seoDescripcion !== undefined && ov.seoDescripcion.trim()
          ? ov.seoDescripcion.trim()
          : cliente.seo.descripcion,
    },
    assets: {
      ...cliente.assets,
      heroFile,
      secundariaFile,
      hero: `/shared/imagenes/${heroFile}`,
      secundaria: `/shared/imagenes/${secundariaFile}`,
      og: `/shared/imagenes/${heroFile}`,
    },
  };
}

export function renderHtmlDesdeMotor(
  cliente: Cliente,
  opciones: {
    pagina: PaginaPreview;
    modo: 'demo' | 'prod';
    paletaId: PaletaId;
    variante: VarianteId;
    override?: ClienteOverride;
    urlBase: string;
    inlineParaIframe: boolean;
  },
): string {
  const preparado = aplicarOverrideEnCliente(cliente, {
    modo: opciones.modo,
    paletaId: opciones.paletaId,
    variante: opciones.variante,
    override: opciones.override,
  });

  const cssInline = opciones.inlineParaIframe ? estilosCss : '';
  const baseImagenes = opciones.inlineParaIframe ? '/__kaze_img__' : '/shared/imagenes';

  let html = '';
  if (opciones.pagina === 'aviso-legal' || opciones.pagina === 'privacidad' || opciones.pagina === 'cookies') {
    html = renderPaginaLegal(preparado, opciones.pagina, {
      modo: opciones.modo,
      urlBase: opciones.urlBase,
      baseAssets: '/shared',
      baseImagenes,
      cssInline,
    });
  } else if (opciones.pagina === '404') {
    html = renderPagina404(preparado, {
      baseAssets: '/shared',
      cssInline,
    });
  } else {
    html = renderPaginaInicio(preparado, {
      modo: opciones.modo,
      urlBase: opciones.urlBase,
      baseAssets: '/shared',
      baseImagenes,
      cssInline,
      varianteOverride: opciones.variante,
      heroSrcOverride: opciones.inlineParaIframe ? opciones.override?.fotoHeroDataUrl : undefined,
      secSrcOverride: opciones.inlineParaIframe ? opciones.override?.fotoSecDataUrl : undefined,
    });
  }

  if (opciones.inlineParaIframe) {
    for (const [nombreArchivo, rutaReal] of Object.entries(IMAGEN_MAP)) {
      html = html.replaceAll(`/__kaze_img__/${nombreArchivo}`, rutaReal);
    }
    html = html.replace(
      '</head>',
      `<script>(function(){
document.addEventListener('click',function(e){
  var a=e.target&&e.target.closest('a');
  if(!a)return;
  var menu=a.closest('details.menu-movil');
  if(menu)menu.removeAttribute('open');
  var h=(a.getAttribute('href')||'').trim();
  if(h.startsWith('#')){
    var id=h.slice(1);
    var el=id?document.getElementById(id):null;
    if(el){e.preventDefault();el.scrollIntoView({behavior:'smooth'});}
    return;
  }
  var mapa={'./':'inicio','./index.html':'inicio','index.html':'inicio','./aviso-legal.html':'aviso-legal','aviso-legal.html':'aviso-legal','./privacidad.html':'privacidad','privacidad.html':'privacidad','./cookies.html':'cookies','cookies.html':'cookies'};
  if(mapa[h]){
    e.preventDefault();
    window.parent.postMessage({type:'kaze-preview-nav',pagina:mapa[h]},'*');
  }else if(h.endsWith('.html')){
    e.preventDefault();
  }
});
window.addEventListener('message',function(ev){
  if(ev.data&&ev.data.type==='kaze-preview-scroll-top'){
    window.scrollTo({top:0,behavior:'smooth'});
  }
});
window.addEventListener('scroll',function(){
  var bar=document.querySelector('.progreso-scroll');
  if(!bar)return;
  var doc=document.documentElement;
  var max=Math.max(1,doc.scrollHeight-window.innerHeight);
  bar.style.width=Math.min(100,Math.max(0,(window.scrollY/max)*100)).toFixed(2)+'%';
},{passive:true});
})();</script></head>`,
    );
  }

  return html;
}

export function inspeccionarSitio(
  cliente: Cliente,
  opciones: {
    modo: 'demo' | 'prod';
    urlBase: string;
    override?: ClienteOverride;
  },
) {
  const preparado = aplicarOverrideEnCliente(cliente, {
    modo: opciones.modo,
    paletaId: opciones.override?.paletaId || cliente.tema.paletaId,
    variante: opciones.override?.variante || cliente.tema.variante || 'editorial',
    override: opciones.override,
  });
  const html = renderPaginaInicio(preparado, {
    modo: opciones.modo,
    urlBase: opciones.urlBase,
    baseAssets: '/shared',
  });
  const encoder = new TextEncoder();
  const paleta = obtenerPaleta(preparado.tema.paletaId, preparado.tema.acentoPersonalizado);
  const contraste = auditarPaleta(paleta);
  const jsonLd = generarJsonLd(preparado, opciones.modo);
  const metaHead = generarMetaHead(preparado, {
    modo: opciones.modo,
    urlBase: opciones.urlBase,
    baseImagenes: '/shared/imagenes',
    rutaRelativa: opciones.modo === 'demo' ? `/${preparado.slug}/` : '/',
  });
  return {
    preparado,
    html,
    htmlBytes: encoder.encode(html).length,
    cssBytes: encoder.encode(estilosCss).length,
    jsBytes: encoder.encode(appJs).length,
    jsonLd,
    metaHead,
    paleta,
    contraste,
    cumpleTodoAA: contraste.every((c) => c.cumpleAA),
  };
}

export function obtenerDefaultsContenido(cliente: Cliente) {
  const sector = cliente.identidad.sector || 'negocio';
  const pack = obtenerPack(sector);
  const contenido = obtenerContenidoPack(sector, cliente.identidad.subnicho);
  return { pack, contenido };
}

export function crearSitioManualEnNavegador(entrada: Parameters<typeof crearSitioManual>[0]): Cliente {
  return crearSitioManual(entrada) as unknown as Cliente;
}

export function parseTextoEstructuradoEnNavegador(texto: string): Cliente {
  return parseTextoEstructurado(texto) as unknown as Cliente;
}

export function ingestarArchivoEnNavegador(
  contenido: string,
  opciones: {
    nombreArchivo?: string;
    sectorForzado?: '' | SectorId;
    campana?: string;
    excluirConWeb?: boolean;
  } = {},
): ClientesBundle {
  const { nombreArchivo = 'importado.csv', sectorForzado = '', campana = 'nueva-campana', excluirConWeb = false } = opciones;
  const limpio = contenido.trim();
  const esJson = nombreArchivo.toLowerCase().endsWith('.json') || limpio.startsWith('[') || limpio.startsWith('{');
  let filas: Array<Record<string, string>> = [];

  if (esJson) {
    const parsed = JSON.parse(limpio);
    if (Array.isArray(parsed)) {
      filas = parsed;
    } else if (parsed && Array.isArray(parsed.clientes)) {
      return parsed as ClientesBundle;
    } else if (parsed && parsed.sitio && parsed.sitio.identidad) {
      const s = parsed.sitio as Cliente;
      return {
        generadoEn: new Date().toISOString(),
        resumen: {
          filasEntrada: 1,
          totalUnicos: 1,
          duplicadosOmitidos: 0,
          moviles: s.contacto?.esMovil ? 1 : 0,
          fijos: s.contacto?.esMovil ? 0 : 1,
          municipiosFallback: 0,
          nombresLimpiados: 0,
        },
        clientes: [s],
      };
    } else if (parsed && Array.isArray(parsed.items)) {
      filas = parsed.items;
    } else {
      throw new Error('El JSON debe ser un array de registros, clientes.json o un archivo .trama.json.');
    }
  } else {
    filas = parseCSV(limpio);
  }

  if (!filas.length) {
    throw new Error('No se encontraron filas válidas en el archivo.');
  }

  const { clientes, resumen } = normalizarRegistros(filas, {
    incluirHashEnSlug: true,
    sectorForzado,
    campana,
    excluirConWeb,
  });

  if (!clientes.length) {
    throw new Error('Todas las filas fueron descartadas por filtros o duplicados.');
  }

  return {
    generadoEn: new Date().toISOString(),
    resumen,
    clientes,
  };
}

export function fusionarLotesEnNavegador(actual: ClientesBundle, nuevo: ClientesBundle) {
  const fusion = fusionarClientes(actual.clientes, nuevo.clientes);
  return {
    anadidos: fusion.anadidos,
    duplicadosSaltados: fusion.duplicadosSaltados,
    bundle: {
      generadoEn: new Date().toISOString(),
      resumen: fusion.resumen,
      clientes: fusion.clientes,
    } satisfies ClientesBundle,
  };
}

async function fetchImagenBytes(ruta: string): Promise<Uint8Array> {
  const res = await fetch(ruta);
  if (!res.ok) throw new Error(`No se pudo cargar imagen ${ruta}`);
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

export async function generarZipDemosEnNavegador(
  clientes: Cliente[],
  overridesMap: Record<string, ClienteOverride>,
  urlBase: string,
): Promise<Blob> {
  const entradas: ZipEntryInput[] = [];
  const baseLimpia = urlBase.replace(/\/$/, '');

  const headers = `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  X-Robots-Tag: noindex, nofollow\n\n/shared/*\n  Cache-Control: public, max-age=31536000, immutable\n`;
  entradas.push({ ruta: '_headers', contenido: headers });
  entradas.push({ ruta: 'robots.txt', contenido: 'User-agent: *\nDisallow: /\n' });
  entradas.push({ ruta: '404.html', contenido: renderPagina404(null, { baseAssets: '/shared' }) });
  entradas.push({ ruta: 'shared/estilos.css', contenido: estilosCss });
  entradas.push({ ruta: 'shared/app.js', contenido: appJs });

  const archivosImg = new Set<string>();
  for (const c of clientes) {
    const ov = overridesMap[c.id];
    const hero = ov?.heroFile || c.assets?.heroFile;
    const sec = ov?.secundariaFile || c.assets?.secundariaFile;
    if (hero) archivosImg.add(hero);
    if (sec) archivosImg.add(sec);
  }
  await Promise.all(
    Array.from(archivosImg).map(async (nombre) => {
      const rutaReal = IMAGEN_MAP[nombre];
      if (!rutaReal) return;
      const bytes = await fetchImagenBytes(rutaReal);
      entradas.push({ ruta: `shared/imagenes/${nombre}`, contenido: bytes });
    }),
  );

  for (const c of clientes) {
    const ov = overridesMap[c.id];
    const paletaId = ov?.paletaId || c.tema.paletaId;
    const variante = ov?.variante || c.tema.variante || 'editorial';
    const preparado = aplicarOverrideEnCliente(c, { modo: 'demo', paletaId, variante, override: ov });

    entradas.push({
      ruta: `${c.slug}/index.html`,
      contenido: renderPaginaInicio(preparado, { modo: 'demo', urlBase: baseLimpia, baseAssets: '/shared' }),
    });
    entradas.push({
      ruta: `${c.slug}/aviso-legal.html`,
      contenido: renderPaginaLegal(preparado, 'aviso-legal', { modo: 'demo', urlBase: baseLimpia, baseAssets: '/shared' }),
    });
    entradas.push({
      ruta: `${c.slug}/privacidad.html`,
      contenido: renderPaginaLegal(preparado, 'privacidad', { modo: 'demo', urlBase: baseLimpia, baseAssets: '/shared' }),
    });
    entradas.push({
      ruta: `${c.slug}/cookies.html`,
      contenido: renderPaginaLegal(preparado, 'cookies', { modo: 'demo', urlBase: baseLimpia, baseAssets: '/shared' }),
    });
  }

  return construirZipBlob(entradas);
}

export async function generarZipProduccionEnNavegador(
  cliente: Cliente,
  opciones: {
    modo?: 'demo' | 'prod';
    paletaId: PaletaId;
    variante: VarianteId;
    override?: ClienteOverride;
    urlBase?: string;
  },
): Promise<Blob> {
  const modo = opciones.modo || 'prod';
  const ov = opciones.override;
  const preparadoBase = aplicarOverrideEnCliente(cliente, {
    modo,
    paletaId: opciones.paletaId,
    variante: opciones.variante,
    override: ov,
  });

  const dominio = (
    modo === 'prod'
      ? ov?.dominio || cliente.seo.dominio || `https://generador-webs-adam.pages.dev/${preparadoBase.slug}`
      : opciones.urlBase || `https://generador-webs-adam.pages.dev/${preparadoBase.slug}`
  ).replace(/\/+$/, '');

  const entradas: ZipEntryInput[] = [];
  const heroFile = ov?.fotoHeroDataUrl ? 'hero-sitio.jpg' : preparadoBase.assets.heroFile || 'mecanica.jpg';
  const secFile = ov?.fotoSecDataUrl ? 'sec-sitio.jpg' : preparadoBase.assets.secundariaFile || 'recepcion.jpg';

  const preparado: Cliente = {
    ...preparadoBase,
    assets: {
      ...preparadoBase.assets,
      heroFile,
      secundariaFile: secFile,
      hero: `/shared/imagenes/${heroFile}`,
      secundaria: `/shared/imagenes/${secFile}`,
      og: `/shared/imagenes/${heroFile}`,
    },
  };

  entradas.push({ ruta: 'shared/estilos.css', contenido: estilosCss });
  entradas.push({ ruta: 'shared/app.js', contenido: appJs });

  if (ov?.fotoHeroDataUrl) {
    entradas.push({ ruta: `shared/imagenes/${heroFile}`, contenido: dataUrlABytes(ov.fotoHeroDataUrl) });
  } else if (IMAGEN_MAP[heroFile]) {
    entradas.push({ ruta: `shared/imagenes/${heroFile}`, contenido: await fetchImagenBytes(IMAGEN_MAP[heroFile]) });
  }

  if (ov?.fotoSecDataUrl) {
    entradas.push({ ruta: `shared/imagenes/${secFile}`, contenido: dataUrlABytes(ov.fotoSecDataUrl) });
  } else if (secFile !== heroFile && IMAGEN_MAP[secFile]) {
    entradas.push({ ruta: `shared/imagenes/${secFile}`, contenido: await fetchImagenBytes(IMAGEN_MAP[secFile]) });
  }

  entradas.push({
    ruta: 'index.html',
    contenido: renderPaginaInicio(preparado, { modo, urlBase: dominio, baseAssets: '/shared' }),
  });
  entradas.push({
    ruta: 'aviso-legal.html',
    contenido: renderPaginaLegal(preparado, 'aviso-legal', { modo, urlBase: dominio, baseAssets: '/shared' }),
  });
  entradas.push({
    ruta: 'privacidad.html',
    contenido: renderPaginaLegal(preparado, 'privacidad', { modo, urlBase: dominio, baseAssets: '/shared' }),
  });
  entradas.push({
    ruta: 'cookies.html',
    contenido: renderPaginaLegal(preparado, 'cookies', { modo, urlBase: dominio, baseAssets: '/shared' }),
  });
  entradas.push({ ruta: '404.html', contenido: renderPagina404(preparado, { baseAssets: '/shared' }) });
  entradas.push({
    ruta: 'robots.txt',
    contenido:
      modo === 'prod'
        ? `User-agent: *\nAllow: /\nSitemap: ${dominio}/sitemap.xml\n`
        : 'User-agent: *\nDisallow: /\n',
  });
  if (modo === 'prod') {
    entradas.push({
      ruta: 'sitemap.xml',
      contenido: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${dominio}/</loc></url>\n  <url><loc>${dominio}/aviso-legal.html</loc></url>\n  <url><loc>${dominio}/privacidad.html</loc></url>\n  <url><loc>${dominio}/cookies.html</loc></url>\n</urlset>\n`,
    });
  }

  return construirZipBlob(entradas);
}

/**
 * Empaqueta uno o varios sitios listos para descomprimir en la carpeta /public de este repo
 * y desplegar en Cloudflare Pages como https://generador-webs-adam.pages.dev/<slug>.
 * Cada sitio incluye sus propios assets en public/<slug>/shared/ para evitar colisiones.
 */
export async function generarZipPublicacionPages(
  clientes: Cliente[],
  overridesMap: Record<string, ClienteOverride>,
  urlBase: string,
): Promise<Blob> {
  const entradas: ZipEntryInput[] = [];
  const baseLimpia = urlBase.replace(/\/+$/, '');
  const cacheImagenes = new Map<string, Uint8Array>();

  async function obtenerBytesImagen(nombre: string): Promise<Uint8Array | null> {
    if (cacheImagenes.has(nombre)) return cacheImagenes.get(nombre)!;
    const rutaReal = IMAGEN_MAP[nombre];
    if (!rutaReal) return null;
    const bytes = await fetchImagenBytes(rutaReal);
    cacheImagenes.set(nombre, bytes);
    return bytes;
  }

  for (const c of clientes) {
    const ov = overridesMap[c.id];
    const paletaId = ov?.paletaId || c.tema.paletaId;
    const variante = ov?.variante || c.tema.variante || 'editorial';
    const preparadoBase = aplicarOverrideEnCliente(c, {
      modo: 'prod',
      paletaId,
      variante,
      override: ov,
    });

    const slug = preparadoBase.slug;
    const baseAssets = `/${slug}/shared`;
    const heroFile = ov?.fotoHeroDataUrl ? 'hero-sitio.jpg' : preparadoBase.assets.heroFile || 'mecanica.jpg';
    const secFile = ov?.fotoSecDataUrl ? 'sec-sitio.jpg' : preparadoBase.assets.secundariaFile || 'recepcion.jpg';

    const preparado: Cliente = {
      ...preparadoBase,
      assets: {
        ...preparadoBase.assets,
        heroFile,
        secundariaFile: secFile,
        hero: `${baseAssets}/imagenes/${heroFile}`,
        secundaria: `${baseAssets}/imagenes/${secFile}`,
        og: `${baseAssets}/imagenes/${heroFile}`,
      },
    };

    entradas.push({ ruta: `public/${slug}/shared/estilos.css`, contenido: estilosCss });
    entradas.push({ ruta: `public/${slug}/shared/app.js`, contenido: appJs });

    if (ov?.fotoHeroDataUrl) {
      entradas.push({
        ruta: `public/${slug}/shared/imagenes/${heroFile}`,
        contenido: dataUrlABytes(ov.fotoHeroDataUrl),
      });
    } else {
      const bytesHero = await obtenerBytesImagen(heroFile);
      if (bytesHero) {
        entradas.push({ ruta: `public/${slug}/shared/imagenes/${heroFile}`, contenido: bytesHero });
      }
    }

    if (ov?.fotoSecDataUrl) {
      entradas.push({
        ruta: `public/${slug}/shared/imagenes/${secFile}`,
        contenido: dataUrlABytes(ov.fotoSecDataUrl),
      });
    } else if (secFile !== heroFile) {
      const bytesSec = await obtenerBytesImagen(secFile);
      if (bytesSec) {
        entradas.push({ ruta: `public/${slug}/shared/imagenes/${secFile}`, contenido: bytesSec });
      }
    }

    const renderOpts = {
      modo: 'prod' as const,
      urlBase: baseLimpia,
      baseAssets,
      baseImagenes: `${baseAssets}/imagenes`,
    };

    entradas.push({
      ruta: `public/${slug}/index.html`,
      contenido: renderPaginaInicio(preparado, renderOpts),
    });
    entradas.push({
      ruta: `public/${slug}/aviso-legal.html`,
      contenido: renderPaginaLegal(preparado, 'aviso-legal', renderOpts),
    });
    entradas.push({
      ruta: `public/${slug}/privacidad.html`,
      contenido: renderPaginaLegal(preparado, 'privacidad', renderOpts),
    });
    entradas.push({
      ruta: `public/${slug}/cookies.html`,
      contenido: renderPaginaLegal(preparado, 'cookies', renderOpts),
    });
    entradas.push({
      ruta: `public/${slug}/404.html`,
      contenido: renderPagina404(preparado, { baseAssets }),
    });
  }

  return construirZipBlob(entradas);
}

