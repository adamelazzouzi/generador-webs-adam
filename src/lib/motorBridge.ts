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
import { aplicarOverrideCliente } from '../../motor/src/lib/override.mjs';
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
  'mecanica.jpg': '/shared/imagenes/mecanica.jpg',
  'mecanica-diagnosis.jpg': '/shared/imagenes/mecanica-diagnosis.jpg',
  'mecanica-alineacion.jpg': '/shared/imagenes/mecanica-alineacion.jpg',
  'mecanica-detalle.jpg': '/shared/imagenes/mecanica-detalle.jpg',
  'recepcion.jpg': '/shared/imagenes/recepcion.jpg',
  'chapa-pintura.jpg': '/shared/imagenes/chapa-pintura.jpg',
  'motos.jpg': '/shared/imagenes/motos.jpg',
  'camiones.jpg': '/shared/imagenes/camiones.jpg',
  'peluqueria.jpg': '/shared/imagenes/peluqueria.jpg',
  'peluqueria-detalle.jpg': '/shared/imagenes/peluqueria-detalle.jpg',
  'reformas.jpg': '/shared/imagenes/reformas.jpg',
  'reformas-detalle.jpg': '/shared/imagenes/reformas-detalle.jpg',
  'hosteleria.jpg': '/shared/imagenes/hosteleria.jpg',
  'hosteleria-detalle.jpg': '/shared/imagenes/hosteleria-detalle.jpg',
  'salud.jpg': '/shared/imagenes/salud.jpg',
  'salud-detalle.jpg': '/shared/imagenes/salud-detalle.jpg',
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
  'hosteleria.jpg': 'Restaurante salón',
  'hosteleria-detalle.jpg': 'Tapas y café',
  'salud.jpg': 'Clínica luminosa',
  'salud-detalle.jpg': 'Consulta bienestar',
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
  return aplicarOverrideCliente(cliente, opciones);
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
  const baseImagenes = opciones.inlineParaIframe ? '/__webgen_img__' : '/shared/imagenes';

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
      html = html.replaceAll(`/__webgen_img__/${nombreArchivo}`, rutaReal);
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
    window.parent.postMessage({type:'webgen-preview-nav',pagina:mapa[h]},'*');
  }else if(h.endsWith('.html')){
    e.preventDefault();
  }
});
window.addEventListener('message',function(ev){
  if(ev.data&&ev.data.type==='webgen-preview-scroll-top'){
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
      throw new Error('El JSON debe ser un array de registros, clientes.json o un archivo .webgen.json / .trama.json.');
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
    const galeria = ov?.contenido?.galeria || c.contenido?.galeria;
    if (Array.isArray(galeria)) {
      for (const g of galeria) {
        if (g?.archivo) archivosImg.add(g.archivo);
      }
    }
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

  const galeriaProd = preparadoBase.secciones?.mostrarGaleria ? preparadoBase.contenido?.galeria : undefined;
  if (Array.isArray(galeriaProd)) {
    const yaIncluidos = new Set([heroFile, secFile]);
    for (const g of galeriaProd) {
      const f = g?.archivo;
      if (f && !yaIncluidos.has(f) && IMAGEN_MAP[f]) {
        yaIncluidos.add(f);
        entradas.push({ ruta: `shared/imagenes/${f}`, contenido: await fetchImagenBytes(IMAGEN_MAP[f]) });
      }
    }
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

    const galeriaPub = preparadoBase.secciones?.mostrarGaleria ? preparadoBase.contenido?.galeria : undefined;
    if (Array.isArray(galeriaPub)) {
      const yaIncluidos = new Set([heroFile, secFile]);
      for (const g of galeriaPub) {
        const f = g?.archivo;
        if (f && !yaIncluidos.has(f)) {
          yaIncluidos.add(f);
          const bytesGal = await obtenerBytesImagen(f);
          if (bytesGal) {
            entradas.push({ ruta: `public/${slug}/shared/imagenes/${f}`, contenido: bytesGal });
          }
        }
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
      contenido: renderPaginaInicio(preparado, { ...renderOpts, rutaRelativa: `/${slug}/` }),
    });
    entradas.push({
      ruta: `public/${slug}/aviso-legal.html`,
      contenido: renderPaginaLegal(preparado, 'aviso-legal', {
        ...renderOpts,
        rutaRelativa: `/${slug}/aviso-legal.html`,
      }),
    });
    entradas.push({
      ruta: `public/${slug}/privacidad.html`,
      contenido: renderPaginaLegal(preparado, 'privacidad', {
        ...renderOpts,
        rutaRelativa: `/${slug}/privacidad.html`,
      }),
    });
    entradas.push({
      ruta: `public/${slug}/cookies.html`,
      contenido: renderPaginaLegal(preparado, 'cookies', {
        ...renderOpts,
        rutaRelativa: `/${slug}/cookies.html`,
      }),
    });
    entradas.push({
      ruta: `public/${slug}/404.html`,
      contenido: renderPagina404(preparado, { baseAssets }),
    });
  }

  return construirZipBlob(entradas);
}

const DATA_URL_IMAGEN_SEGURA = /^data:image\/(?:jpeg|jpg|png|webp);base64,[a-zA-Z0-9+/=]+$/;

/**
 * Construye las 5 páginas HTML de producción listas para enviarse a /api/publicar
 * y servirse en tiempo real desde Cloudflare Pages Functions + KV.
 */
export function construirPaquetePublicacion(
  cliente: Cliente,
  opciones: {
    slug: string;
    paletaId: PaletaId;
    variante: VarianteId;
    override?: ClienteOverride;
    urlBase: string;
  },
): {
  slug: string;
  titulo: string;
  paginas: Record<PaginaPreview, string>;
} {
  const ov = opciones.override;
  const preparadoBase = aplicarOverrideEnCliente(cliente, {
    modo: 'prod',
    paletaId: opciones.paletaId,
    variante: opciones.variante,
    override: ov,
  });

  const slugLimpio = opciones.slug.trim().toLowerCase();
  const baseLimpia = opciones.urlBase.replace(/\/+$/, '');
  const urlSitio = `${baseLimpia}/${encodeURIComponent(slugLimpio)}`;
  const heroOverride =
    ov?.fotoHeroDataUrl && DATA_URL_IMAGEN_SEGURA.test(ov.fotoHeroDataUrl)
      ? ov.fotoHeroDataUrl
      : undefined;
  const secOverride =
    ov?.fotoSecDataUrl && DATA_URL_IMAGEN_SEGURA.test(ov.fotoSecDataUrl)
      ? ov.fotoSecDataUrl
      : undefined;

  const preparado: Cliente = {
    ...preparadoBase,
    slug: slugLimpio,
  };

  const renderOpts = {
    modo: 'prod' as const,
    urlBase: urlSitio,
    baseAssets: '/shared',
    baseImagenes: '/shared/imagenes',
  };

  return {
    slug: slugLimpio,
    titulo: preparado.identidad.nombre,
    paginas: {
      inicio: renderPaginaInicio(preparado, {
        ...renderOpts,
        rutaRelativa: '/',
        heroSrcOverride: heroOverride,
        secSrcOverride: secOverride,
      }),
      'aviso-legal': renderPaginaLegal(preparado, 'aviso-legal', {
        ...renderOpts,
        rutaRelativa: '/aviso-legal.html',
      }),
      privacidad: renderPaginaLegal(preparado, 'privacidad', {
        ...renderOpts,
        rutaRelativa: '/privacidad.html',
      }),
      cookies: renderPaginaLegal(preparado, 'cookies', {
        ...renderOpts,
        rutaRelativa: '/cookies.html',
      }),
      '404': renderPagina404(preparado, { baseAssets: '/shared' }),
    },
  };
}


