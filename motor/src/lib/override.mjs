/**
 * Fuente única de verdad para slugs reservados y aplicación de overrides
 * entre la app web (motorBridge.ts) y los scripts CLI (publicar.mjs, generar.mjs).
 * Cero dependencias de Node. ESM isomórfico.
 */

export const SLUGS_RESERVADOS = new Set([
  'assets',
  'shared',
  'src',
  'api',
  'index',
  'index.html',
  'robots.txt',
  'sitemap.xml',
  'favicon.ico',
  'manifest.webmanifest',
  'sw.js',
  '_headers',
  '_redirects',
  '404',
  '404.html',
]);

export function esSlugReservado(slug = '') {
  const limpio = String(slug || '').trim().toLowerCase();
  return !limpio || SLUGS_RESERVADOS.has(limpio);
}

function normalizarHorario(horarioRaw, fallback = []) {
  if (Array.isArray(horarioRaw)) {
    return horarioRaw.map((l) => String(l).trim()).filter(Boolean);
  }
  if (typeof horarioRaw === 'string') {
    return horarioRaw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
  }
  return Array.isArray(fallback) ? fallback : [];
}

function recalcularContactoDesdeTelefono(telefono, igUrl, fallbackContacto = {}) {
  const telLimpio = String(telefono ?? '').trim();
  const compacto = telLimpio.replace(/[\s\-().]+/g, '');
  const esMovil = /^(\+34|0034)?[67]\d{8}$/.test(compacto);
  const soloDigitos = compacto.replace(/\D/g, '');
  const whatsappNumero = esMovil
    ? soloDigitos.startsWith('34')
      ? soloDigitos
      : `34${soloDigitos.slice(-9)}`
    : '';
  const metodoPrincipal = esMovil ? 'whatsapp' : igUrl ? 'instagram' : 'telefono';

  return {
    telefono: telLimpio,
    esMovil,
    metodoPrincipal,
    whatsapp: {
      ...(fallbackContacto.whatsapp || {}),
      numero: whatsappNumero,
    },
  };
}

/**
 * Aplica un override plano del Estudio/Backup sobre un registro canónico de cliente.
 */
export function aplicarOverrideCliente(cliente, opciones = {}) {
  const ov = opciones.override;
  const modo = opciones.modo || cliente.modo || 'demo';

  const horario = ov?.horario !== undefined ? normalizarHorario(ov.horario, cliente.horario) : cliente.horario;
  const telefono = ov?.telefono !== undefined ? String(ov.telefono).trim() : cliente.contacto?.telefono || '';
  const igUrl =
    ov?.instagramUrl !== undefined ? String(ov.instagramUrl).trim() : cliente.contacto?.instagram?.url || '';
  const igUsuario =
    ov?.instagramUsuario !== undefined
      ? String(ov.instagramUsuario).trim()
      : cliente.contacto?.instagram?.usuario || '';
  const contactoCalc = recalcularContactoDesdeTelefono(telefono, igUrl, cliente.contacto);

  const heroFile = ov?.heroFile || cliente.assets?.heroFile || 'mecanica.jpg';
  const secundariaFile = ov?.secundariaFile || cliente.assets?.secundariaFile || 'recepcion.jpg';

  return {
    ...cliente,
    modo,
    identidad: {
      ...cliente.identidad,
      nombre: ov?.nombre?.trim() || cliente.identidad.nombre,
      categoria: ov?.categoria?.trim() || cliente.identidad.categoria,
    },
    tema: {
      ...cliente.tema,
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
      direccion: ov?.direccion !== undefined ? String(ov.direccion).trim() : cliente.ubicacion.direccion,
      codigoPostal:
        ov?.codigoPostal !== undefined ? String(ov.codigoPostal).trim() : cliente.ubicacion.codigoPostal,
      urlMaps: ov?.urlMaps !== undefined ? String(ov.urlMaps).trim() : cliente.ubicacion.urlMaps,
    },
    contacto: {
      ...cliente.contacto,
      ...contactoCalc,
      email: ov?.email !== undefined ? String(ov.email).trim() : cliente.contacto.email,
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
      razonSocial:
        ov?.razonSocial !== undefined ? String(ov.razonSocial).trim() : cliente.legal?.razonSocial || '',
      identificadorFiscal:
        ov?.identificadorFiscal !== undefined
          ? String(ov.identificadorFiscal).trim()
          : cliente.legal?.identificadorFiscal || '',
    },
    seo: {
      titulo: ov?.seoTitulo !== undefined ? String(ov.seoTitulo).trim() : cliente.seo?.titulo || '',
      dominio: ov?.dominio !== undefined ? String(ov.dominio).trim() : cliente.seo?.dominio || '',
      descripcion:
        ov?.seoDescripcion !== undefined && String(ov.seoDescripcion).trim()
          ? String(ov.seoDescripcion).trim()
          : cliente.seo?.descripcion || '',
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

/**
 * Aplica un archivo de override anidado de CLI (generado por construirOverrideJson).
 */
export function aplicarOverrideCli(cliente, ov) {
  if (!ov || typeof ov !== 'object') return cliente;

  const contactoMerged = { ...cliente.contacto, ...(ov.contacto || {}) };
  const telefono = contactoMerged.telefono ?? cliente.contacto?.telefono ?? '';
  const igUrl = contactoMerged.instagram?.url || cliente.contacto?.instagram?.url || '';
  const contactoCalc = recalcularContactoDesdeTelefono(telefono, igUrl, contactoMerged);

  return {
    ...cliente,
    ...ov,
    identidad: { ...cliente.identidad, ...(ov.identidad || {}) },
    ubicacion: { ...cliente.ubicacion, ...(ov.ubicacion || {}) },
    contacto: {
      ...contactoMerged,
      ...contactoCalc,
      instagram: {
        ...(cliente.contacto?.instagram || {}),
        ...(ov.contacto?.instagram || {}),
      },
    },
    horario: ov.horario !== undefined ? normalizarHorario(ov.horario, cliente.horario) : cliente.horario,
    legal: { ...cliente.legal, ...(ov.legal || {}) },
    seo: { ...cliente.seo, ...(ov.seo || {}) },
    tema: { ...cliente.tema, ...(ov.tema || {}) },
    contenido: ov.contenido
      ? { ...(cliente.contenido || {}), ...ov.contenido }
      : cliente.contenido,
    secciones: ov.secciones
      ? { ...(cliente.secciones || {}), ...ov.secciones }
      : cliente.secciones,
  };
}
