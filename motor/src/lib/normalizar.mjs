/**
 * Normalizador isomórfico v3 de CSV / Apify JSON a esquema canónico multi-nicho.
 * Soporta fusión incremental (merge sin duplicados), campañas y detección de web existente.
 */
import { detectarSectorYSubnicho, obtenerFotosPack, obtenerPack } from '../packs/index.mjs';

const ACRONIMOS = new Set([
  'ARC', 'BND', 'CA', 'DJ', 'GTR', 'JG', 'JVI', 'MAG', 'NAS', 'RPM', 'TMR', 'TJM', 'ZGZ', 'AM', 'AP', 'JJ',
  'II', 'III', 'IV', 'ITV', '4X4',
]);

const PARTICULAS_MIN = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'en', 'a', 'con', 'por']);

export const VARIANTES_ORDEN = ['editorial', 'taller-directo', 'bento-tecnico', 'impacto-split'];
export const PALETAS_ORDEN = [
  'acero-azul',
  'obsidiana-lima',
  'marfil-terracota',
  'estudio-violeta',
  'grafito-ambar',
  'pizarra-esmeralda',
  'medianoche-cian',
  'tinta-carmesi',
  'noche-cobalto',
  'piedra-oliva',
];

export function parseCSV(texto) {
  const limpio = String(texto || '').replace(/^\uFEFF/, '').trim();
  if (!limpio) return [];
  const filas = [];
  let fila = [];
  let campo = '';
  let entreComillas = false;

  for (let i = 0; i < limpio.length; i++) {
    const ch = limpio[i];
    if (entreComillas) {
      if (ch === '"') {
        if (limpio[i + 1] === '"') {
          campo += '"';
          i++;
        } else {
          entreComillas = false;
        }
      } else {
        campo += ch;
      }
    } else if (ch === '"') {
      entreComillas = true;
    } else if (ch === ',') {
      fila.push(campo.trim());
      campo = '';
    } else if (ch === '\r') {
      continue;
    } else if (ch === '\n') {
      fila.push(campo.trim());
      if (fila.some((c) => c !== '')) filas.push(fila);
      fila = [];
      campo = '';
    } else {
      campo += ch;
    }
  }
  fila.push(campo.trim());
  if (fila.some((c) => c !== '')) filas.push(fila);

  if (filas.length < 2) return [];
  const cabeceras = filas[0].map((h) => h.trim());
  return filas.slice(1).map((cols) => {
    const obj = {};
    cabeceras.forEach((h, idx) => {
      obj[h] = cols[idx] ?? '';
    });
    return obj;
  });
}

export function extraerPlaceId(url = '') {
  const m = String(url).match(/query_place_id=([^&]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

function capitalizarPalabra(palabra) {
  const lower = palabra.toLocaleLowerCase('es-ES');
  return lower.charAt(0).toLocaleUpperCase('es-ES') + lower.slice(1);
}

export function limpiarNombreComercial(nombreBruto = '') {
  const original = String(nombreBruto).replace(/\s+/g, ' ').trim();
  const sinSociedad = original
    .replace(/[,.\s]+(S\.?\s*L\.?\s*U\.?|S\.?\s*L\.?|S\.?\s*A\.?|S\.?\s*CV\.?|S\.?\s*C\.?|S\.?\s*COOP\.?)\.?$/i, '')
    .replace(/[,.\s]+$/g, '')
    .trim();

  const palabras = sinSociedad.split(' ').filter(Boolean);
  const normalizadas = palabras.map((palabra, idx) => {
    if (/^([a-zA-Z]\.){2,}$/.test(palabra)) return palabra.toUpperCase();
    const sinPuntos = palabra.replace(/[.,]/g, '');
    const upper = sinPuntos.toLocaleUpperCase('es-ES');
    if (ACRONIMOS.has(upper)) return palabra.toUpperCase();

    const esTodoMayus = sinPuntos.length >= 2 && sinPuntos === upper && /[A-ZÁÉÍÓÚÑ]/.test(sinPuntos);
    const esTodoMinus = sinPuntos === sinPuntos.toLocaleLowerCase('es-ES') && /[a-záéíóúñ]/.test(sinPuntos);

    if (idx > 0 && PARTICULAS_MIN.has(sinPuntos.toLocaleLowerCase('es-ES'))) {
      return palabra.toLocaleLowerCase('es-ES');
    }
    if (esTodoMayus || esTodoMinus) {
      if (palabra.includes('-')) {
        return palabra
          .split('-')
          .map((parte) => (ACRONIMOS.has(parte.toUpperCase()) ? parte.toUpperCase() : capitalizarPalabra(parte)))
          .join('-');
      }
      return capitalizarPalabra(palabra);
    }
    return palabra;
  });

  const nombreVisible = normalizadas.join(' ') || original;
  return {
    nombreVisible,
    nombreOriginal: original,
    fueLimpiado: nombreVisible !== original,
  };
}

export function clasificarTelefono(telefonoRaw = '') {
  const limpio = String(telefonoRaw).trim();
  const compacto = limpio.replace(/[\s\-().]+/g, '');
  const esMovil = /^(\+34|0034)?[67]\d{8}$/.test(compacto);
  const soloDigitos = compacto.replace(/\D/g, '');
  const whatsappNumero = esMovil
    ? soloDigitos.startsWith('34')
      ? soloDigitos
      : `34${soloDigitos.slice(-9)}`
    : '';
  return {
    raw: limpio,
    esMovil,
    metodoPrincipal: esMovil ? 'whatsapp' : 'telefono',
    whatsappNumero,
  };
}

export function detectarSubnicho(categoria = '') {
  return detectarSectorYSubnicho(categoria).subnicho;
}

export function slugify(texto = '') {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function hashCorto(semilla = '') {
  let hash = 0x811c9dc5;
  const str = String(semilla);
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0').slice(0, 4);
}

function leerCampo(row, claves) {
  for (const k of claves) {
    if (row && row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== '') {
      return String(row[k]).trim();
    }
  }
  return '';
}

export function normalizarRegistros(filas = [], opciones = {}) {
  const {
    incluirHashEnSlug = true,
    sectorForzado = '',
    campana = 'aragon-talleres',
    excluirConWeb = false,
  } = opciones;

  const vistos = new Set();
  const slugsUsados = new Set();
  const clientes = [];
  let duplicadosOmitidos = 0;
  let conWebOmitidos = 0;
  let conWebDetectados = 0;
  let municipiosFallback = 0;
  let nombresLimpiados = 0;

  filas.forEach((row, index) => {
    const urlMaps = leerCampo(row, ['Url', 'url', 'mapsUrl', 'googleMapsUrl']);
    const placeId = leerCampo(row, ['placeId', 'place_id']) || extraerPlaceId(urlMaps);
    const nombreCrudo = leerCampo(row, ['Nombre', 'nombre', 'title', 'name']);
    const telCrudo = leerCampo(row, ['Teléfono', 'Telefono', 'telefono', 'phone', 'phoneUnformatted']);
    const webExistente = leerCampo(row, ['Website', 'website', 'Web', 'web', 'Sitio web', 'sitio_web']);

    const claveUnica = placeId || `${nombreCrudo}|${telCrudo}`.toLowerCase();
    if (!nombreCrudo || vistos.has(claveUnica)) {
      if (nombreCrudo) duplicadosOmitidos++;
      return;
    }
    vistos.add(claveUnica);

    if (webExistente) {
      conWebDetectados++;
      if (excluirConWeb) {
        conWebOmitidos++;
        return;
      }
    }

    const { nombreVisible, nombreOriginal, fueLimpiado } = limpiarNombreComercial(nombreCrudo);
    if (fueLimpiado) nombresLimpiados++;

    const provincia = leerCampo(row, ['Provincia', 'provincia', 'state']) || 'Aragón';
    const municipioCrudo = leerCampo(row, ['Municipio', 'municipio', 'city', 'neighborhood']);
    const municipioUsadoFallback = !municipioCrudo;
    if (municipioUsadoFallback) municipiosFallback++;
    const municipio = municipioCrudo || provincia;

    const categoria = leerCampo(row, ['Categoría', 'Categoria', 'categoria', 'categoryName']) || 'Negocio local';
    const { sector, subnicho } = detectarSectorYSubnicho(categoria, sectorForzado);
    const pack = obtenerPack(sector);

    const puntuacionRaw = leerCampo(row, ['Puntuación', 'Puntuacion', 'puntuacion', 'totalScore']) || '0';
    const resenasRaw = leerCampo(row, ['Reseñas', 'Resenas', 'resenas', 'reviewsCount']) || '0';
    const puntuacion = Number(puntuacionRaw.replace(',', '.')) || 0;
    const resenas = parseInt(resenasRaw.replace(/[^\d]/g, ''), 10) || 0;
    const tel = clasificarTelefono(telCrudo);

    const baseSlug = slugify(nombreVisible) || `negocio-${index + 1}`;
    const sufijo = hashCorto(claveUnica);
    let slug = incluirHashEnSlug ? `${baseSlug}-${sufijo}` : baseSlug;
    let contador = 2;
    while (slugsUsados.has(slug)) {
      slug = `${baseSlug}-${contador++}`;
    }
    slugsUsados.add(slug);

    const idx = clientes.length;
    const id = `kaze-${sufijo}`;
    const paletaId = PALETAS_ORDEN[idx % PALETAS_ORDEN.length];
    const variante = VARIANTES_ORDEN[idx % VARIANTES_ORDEN.length];
    const fotos = obtenerFotosPack(sector, subnicho, idx);

    clientes.push({
      id,
      slug,
      placeId,
      modo: 'demo',
      identidad: {
        nombre: nombreVisible,
        nombreOriginal,
        fueLimpiado,
        categoria,
        sector,
        subnicho,
        campana: campana || 'general',
      },
      ubicacion: {
        municipio,
        provincia,
        municipioUsadoFallback,
        direccion: leerCampo(row, ['Direccion', 'Dirección', 'address', 'street']),
        codigoPostal: leerCampo(row, ['CP', 'codigoPostal', 'postalCode']),
        urlMaps,
      },
      contacto: {
        metodoPrincipal: tel.metodoPrincipal,
        telefono: tel.raw,
        esMovil: tel.esMovil,
        webExistente,
        email: leerCampo(row, ['Email', 'email']),
        textoBoton: tel.metodoPrincipal === 'whatsapp' ? pack.textoBotonWhatsapp : pack.textoBotonTelefono,
        mostrarFlotante: true,
        whatsapp: {
          numero: tel.whatsappNumero,
          mensajeInicial: pack.mensajeWhatsapp(nombreVisible),
        },
        instagram: {
          usuario: '',
          url: '',
        },
      },
      reputacion: {
        puntuacion,
        resenas,
      },
      horario: [],
      tema: {
        paletaId,
        variante,
        tipografiaId: 'jakarta-dm',
        estiloBorde: 'suave',
        texturaFondo: 'atmosfera',
        densidad: 'equilibrada',
      },
      legal: {
        razonSocial: '',
        identificadorFiscal: '',
      },
      seo: {
        titulo: '',
        dominio: '',
        descripcion: `${nombreVisible} en ${municipio} (${provincia}). ${categoria}${resenas > 0 ? ` con ${puntuacion.toFixed(1).replace('.', ',')} estrellas basadas en ${resenas} reseñas en Google` : ''}.`,
      },
      assets: {
        heroFile: fotos.hero,
        secundariaFile: fotos.secundaria,
        hero: `/shared/imagenes/${fotos.hero}`,
        secundaria: `/shared/imagenes/${fotos.secundaria}`,
        og: `/shared/imagenes/${fotos.hero}`,
      },
    });
  });

  clientes.sort((a, b) => b.reputacion.resenas - a.reputacion.resenas || b.reputacion.puntuacion - a.reputacion.puntuacion);

  return {
    clientes,
    resumen: {
      filasEntrada: filas.length,
      totalUnicos: clientes.length,
      duplicadosOmitidos,
      conWebDetectados,
      conWebOmitidos,
      moviles: clientes.filter((c) => c.contacto.esMovil).length,
      fijos: clientes.filter((c) => !c.contacto.esMovil).length,
      municipiosFallback,
      nombresLimpiados,
    },
  };
}

/**
 * Crea un sitio completo y válido desde cero a partir de un formulario o preset.
 */
export function crearSitioManual(entrada = {}) {
  const nombreRaw = String(entrada.nombre || 'Nuevo Sitio Web').trim();
  const { nombreVisible, nombreOriginal, fueLimpiado } = limpiarNombreComercial(nombreRaw);
  const categoria = String(entrada.categoria || 'Estudio profesional').trim();
  const { sector, subnicho } = detectarSectorYSubnicho(categoria, entrada.sector || 'negocio');
  const pack = obtenerPack(sector);
  const municipio = String(entrada.municipio || 'Madrid').trim();
  const provincia = String(entrada.provincia || municipio).trim();
  const tel = clasificarTelefono(entrada.telefono || '+34 600 000 000');
  const fotos = obtenerFotosPack(sector, subnicho, entrada.fotoIndex || 0);
  const semilla = `${nombreVisible}|${municipio}|${Date.now()}|${Math.random()}`;
  const sufijo = hashCorto(semilla);
  const slugSolicitado = entrada.slug ? slugify(entrada.slug) : '';
  const slug = slugSolicitado || `${slugify(nombreVisible) || 'sitio'}-${sufijo}`;

  const serviciosCustom = Array.isArray(entrada.servicios)
    ? entrada.servicios.filter((s) => s && s.titulo && String(s.titulo).trim())
    : [];
  const metricasCustom = Array.isArray(entrada.metricas)
    ? entrada.metricas.filter((m) => m && (m.valor || m.etiqueta))
    : [];
  const testimoniosCustom = Array.isArray(entrada.testimonios)
    ? entrada.testimonios.filter((t) => t && t.texto && String(t.texto).trim())
    : [];

  return {
    id: `kaze-${sufijo}`,
    slug,
    placeId: '',
    modo: 'demo',
    identidad: {
      nombre: nombreVisible,
      nombreOriginal,
      fueLimpiado,
      categoria,
      sector,
      subnicho: entrada.subnicho || subnicho,
      campana: String(entrada.campana || 'manual').trim() || 'manual',
    },
    ubicacion: {
      municipio,
      provincia,
      municipioUsadoFallback: false,
      direccion: String(entrada.direccion || '').trim(),
      codigoPostal: String(entrada.codigoPostal || '').trim(),
      urlMaps: String(entrada.urlMaps || '').trim(),
    },
    contacto: {
      metodoPrincipal: tel.metodoPrincipal,
      telefono: tel.raw,
      esMovil: tel.esMovil,
      webExistente: '',
      email: String(entrada.email || '').trim(),
      textoBoton: entrada.ctaPrincipal || (tel.metodoPrincipal === 'whatsapp' ? pack.textoBotonWhatsapp : pack.textoBotonTelefono),
      mostrarFlotante: true,
      whatsapp: {
        numero: tel.whatsappNumero,
        mensajeInicial: pack.mensajeWhatsapp(nombreVisible),
      },
      instagram: { usuario: '', url: '' },
    },
    reputacion: {
      puntuacion: Number(entrada.puntuacion) || 0,
      resenas: Number(entrada.resenas) || 0,
    },
    horario: Array.isArray(entrada.horario)
      ? entrada.horario
      : String(entrada.horario || '')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
    tema: {
      paletaId: entrada.paletaId || 'acero-azul',
      variante: entrada.variante || 'editorial',
      tipografiaId: entrada.tipografiaId || 'jakarta-dm',
      estiloBorde: entrada.estiloBorde || 'suave',
      texturaFondo: entrada.texturaFondo || 'atmosfera',
      densidad: entrada.densidad || 'equilibrada',
      acentoPersonalizado: entrada.acentoPersonalizado || '',
    },
    contenido: {
      heroEtiqueta: String(entrada.heroEtiqueta || '').trim(),
      heroTitulo: String(entrada.heroTitulo || '').trim(),
      heroSubtitulo: String(entrada.heroSubtitulo || '').trim(),
      ctaPrincipal: String(entrada.ctaPrincipal || '').trim(),
      ctaSecundario: String(entrada.ctaSecundario || '').trim(),
      metricas: metricasCustom.length ? metricasCustom : undefined,
      sobreTitulo: String(entrada.sobreTitulo || '').trim(),
      sobreTexto: String(entrada.sobreTexto || '').trim(),
      serviciosTitulo: String(entrada.serviciosTitulo || '').trim(),
      serviciosSubtitulo: String(entrada.serviciosSubtitulo || '').trim(),
      servicios: serviciosCustom.length ? serviciosCustom : undefined,
      procesoTitulo: String(entrada.procesoTitulo || '').trim(),
      procesoSubtitulo: String(entrada.procesoSubtitulo || '').trim(),
      testimoniosTitulo: String(entrada.testimoniosTitulo || '').trim(),
      testimonios: testimoniosCustom.length ? testimoniosCustom : undefined,
      ctaFinalTitulo: String(entrada.ctaFinalTitulo || '').trim(),
      ctaFinalSubtitulo: String(entrada.ctaFinalSubtitulo || '').trim(),
      ctaFinalBoton: String(entrada.ctaFinalBoton || '').trim(),
      pieLema: String(entrada.pieLema || '').trim(),
    },
    legal: {
      razonSocial: String(entrada.razonSocial || '').trim(),
      identificadorFiscal: String(entrada.identificadorFiscal || '').trim(),
    },
    seo: {
      titulo: String(entrada.seoTitulo || '').trim(),
      dominio: String(entrada.dominio || '').trim(),
      descripcion:
        String(entrada.descripcion || '').trim() ||
        `${nombreVisible} en ${municipio} (${provincia}). ${categoria} con atención directa y presupuesto claro.`,
    },
    assets: {
      heroFile: entrada.heroFile || fotos.hero,
      secundariaFile: entrada.secundariaFile || fotos.secundaria,
      hero: `/shared/imagenes/${entrada.heroFile || fotos.hero}`,
      secundaria: `/shared/imagenes/${entrada.secundariaFile || fotos.secundaria}`,
      og: `/shared/imagenes/${entrada.heroFile || fotos.hero}`,
    },
  };
}

/**
 * Parser rápido y determinista de texto libre estructurado (Clave: Valor)
 * para generar una web en segundos pegando notas o fichas copiadas.
 */
export function parseTextoEstructurado(texto = '') {
  const lineas = String(texto || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const datos = {
    nombre: '',
    categoria: '',
    sector: '',
    municipio: '',
    provincia: '',
    direccion: '',
    telefono: '',
    email: '',
    horario: '',
    descripcion: '',
    servicios: [],
    heroSubtitulo: '',
  };

  for (const linea of lineas) {
    const idx = linea.indexOf(':');
    if (idx === -1) {
      if (!datos.nombre) datos.nombre = linea;
      else if (!datos.descripcion) datos.descripcion = linea;
      continue;
    }
    const clave = linea
      .slice(0, idx)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
    const valor = linea.slice(idx + 1).trim();
    if (!valor) continue;

    if (/^(nombre|marca|negocio|empresa|titulo)$/.test(clave)) datos.nombre = valor;
    else if (/^(categoria|actividad|tipo|especialidad)$/.test(clave)) datos.categoria = valor;
    else if (/^(sector|nicho|pack)$/.test(clave)) {
      if (/(pelu|barber|estet)/.test(valor.toLowerCase())) datos.sector = 'peluqueria';
      else if (/(reform|fontan|electr|obra)/.test(valor.toLowerCase())) datos.sector = 'reformas';
      else if (/(taller|motor|coche|moto|chapa)/.test(valor.toLowerCase())) datos.sector = 'talleres';
      else datos.sector = 'negocio';
    } else if (/^(ciudad|municipio|localidad|poblacion)$/.test(clave)) datos.municipio = valor;
    else if (/^(provincia|region|comunidad)$/.test(clave)) datos.provincia = valor;
    else if (/^(direccion|calle|ubicacion)$/.test(clave)) datos.direccion = valor;
    else if (/^(telefono|tel|whatsapp|movil)$/.test(clave)) datos.telefono = valor;
    else if (/^(email|correo|mail)$/.test(clave)) datos.email = valor;
    else if (/^(horario|horas|apertura)$/.test(clave)) datos.horario = valor;
    else if (/^(subtitulo|lema|claim|eslogan)$/.test(clave)) datos.heroSubtitulo = valor;
    else if (/^(descripcion|resumen|sobre|texto)$/.test(clave)) datos.descripcion = valor;
    else if (/^(servicios|servicio|trabajos|especialidades)$/.test(clave)) {
      datos.servicios = valor
        .split(/[,;|]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((titulo) => ({
          titulo,
          desc: `Atención especializada en ${titulo.toLowerCase()} con asesoramiento claro y resultado cuidado.`,
        }));
    }
  }

  return crearSitioManual(datos);
}

/**
 * Fusiona un lote nuevo sobre uno existente sin duplicar por placeId/id/slug.
 */
export function fusionarClientes(existentes = [], nuevos = []) {
  const claves = new Set();
  const slugs = new Set();
  const resultado = [];

  for (const c of existentes) {
    claves.add(c.placeId || c.id);
    slugs.add(c.slug);
    resultado.push(c);
  }

  let anadidos = 0;
  let duplicadosSaltados = 0;

  for (const n of nuevos) {
    const clave = n.placeId || n.id;
    if (claves.has(clave)) {
      duplicadosSaltados++;
      continue;
    }
    let slug = n.slug;
    let k = 2;
    while (slugs.has(slug)) {
      slug = `${n.slug}-${k++}`;
    }
    slugs.add(slug);
    claves.add(clave);
    resultado.push({ ...n, slug });
    anadidos++;
  }

  resultado.sort((a, b) => b.reputacion.resenas - a.reputacion.resenas || b.reputacion.puntuacion - a.reputacion.puntuacion);

  return {
    clientes: resultado,
    anadidos,
    duplicadosSaltados,
    resumen: {
      filasEntrada: existentes.length + nuevos.length,
      totalUnicos: resultado.length,
      duplicadosOmitidos: duplicadosSaltados,
      conWebDetectados: resultado.filter((c) => Boolean(c.contacto?.webExistente)).length,
      conWebOmitidos: 0,
      moviles: resultado.filter((c) => c.contacto.esMovil).length,
      fijos: resultado.filter((c) => !c.contacto.esMovil).length,
      municipiosFallback: resultado.filter((c) => c.ubicacion.municipioUsadoFallback).length,
      nombresLimpiados: resultado.filter((c) => c.identidad.fueLimpiado).length,
    },
  };
}

