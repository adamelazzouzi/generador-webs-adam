import {
  CLAVES_PAGINA_VALIDAS,
  KEY_INDICE_SLUGS,
  MAX_BYTES_PAGINA,
  MAX_BYTES_TOTAL,
  MAX_SITIOS_INDICE,
  compararConstante,
  esMismoOrigen,
  esSlugValido,
  jsonResponse,
  keySitio,
  leerBearer,
  type IndiceSitioItem,
  type PagesContextLike,
  type PaginaPublicada,
  type SitioPublicadoRecord,
} from '../_shared';

export async function onRequestGet(context: PagesContextLike): Promise<Response> {
  const kvConfigurado = Boolean(context.env.WEBGEN_SITES);
  const requiereClave = Boolean(context.env.PUBLISH_SECRET?.trim());
  return jsonResponse({
    disponible: kvConfigurado,
    requiereClave,
  });
}

export async function onRequestPost(context: PagesContextLike): Promise<Response> {
  const { request, env } = context;

  if (!esMismoOrigen(request)) {
    return jsonResponse({ error: 'Origen no autorizado.' }, 403);
  }

  const kv = env.WEBGEN_SITES;
  if (!kv) {
    return jsonResponse(
      {
        error: 'El almacenamiento WEBGEN_SITES no está conectado todavía en Cloudflare Pages.',
        codigo: 'KV_NO_CONFIGURADO',
      },
      503,
    );
  }

  const secret = env.PUBLISH_SECRET?.trim() || '';
  if (secret) {
    const token = leerBearer(request);
    if (!token || !compararConstante(token, secret)) {
      return jsonResponse(
        {
          error: 'Introduce el código de publicación para subir la web.',
          codigo: 'CLAVE_REQUERIDA',
        },
        401,
      );
    }
  }

  let rawBody = '';
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ error: 'No se pudo leer la petición.' }, 400);
  }

  const encoder = new TextEncoder();
  if (encoder.encode(rawBody).length > MAX_BYTES_TOTAL) {
    return jsonResponse(
      { error: 'La web pesa demasiado (usa fotos más ligeras e inténtalo de nuevo).' },
      413,
    );
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: 'El cuerpo JSON no es válido.' }, 400);
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return jsonResponse({ error: 'Formato de publicación no válido.' }, 400);
  }

  const body = payload as Record<string, unknown>;
  const slug = String(body.slug || '').trim().toLowerCase();
  if (!esSlugValido(slug)) {
    return jsonResponse(
      { error: 'La ruta corta solo puede llevar minúsculas, números y guiones (y no ser reservada).' },
      400,
    );
  }

  const titulo = String(body.titulo || slug).trim().slice(0, 120) || slug;
  const sobreescribir = body.sobreescribir === true;
  const paginasRaw = body.paginas;
  if (!paginasRaw || typeof paginasRaw !== 'object' || Array.isArray(paginasRaw)) {
    return jsonResponse({ error: 'Faltan las páginas HTML para publicar.' }, 400);
  }

  const paginas: Partial<Record<PaginaPublicada, string>> = {};
  const mapRaw = paginasRaw as Record<string, unknown>;

  for (const clave of CLAVES_PAGINA_VALIDAS) {
    const html = mapRaw[clave];
    if (html === undefined) continue;
    if (typeof html !== 'string') {
      return jsonResponse({ error: `La página "${clave}" no es texto HTML válido.` }, 400);
    }
    const limpio = html.trimStart();
    if (!/^<!doctype\s+html>/i.test(limpio)) {
      return jsonResponse({ error: `La página "${clave}" debe ser un documento HTML completo.` }, 400);
    }
    if (encoder.encode(html).length > MAX_BYTES_PAGINA) {
      return jsonResponse({ error: `La página "${clave}" supera el tamaño permitido.` }, 413);
    }
    paginas[clave] = html;
  }

  if (!paginas.inicio) {
    return jsonResponse({ error: 'Falta la página principal (inicio).' }, 400);
  }

  // Sin PUBLISH_SECRET configurado, evitar que un usuario sobrescriba sin querer una ruta ya ocupada
  const existente = (await kv.get(keySitio(slug), { type: 'json' })) as SitioPublicadoRecord | null;
  if (existente && !secret && !sobreescribir) {
    return jsonResponse(
      {
        error: `La dirección /${slug}/ ya está publicada. Elige otra ruta corta o confirma que quieres sustituirla.`,
        codigo: 'SLUG_OCUPADO',
      },
      409,
    );
  }

  const ahora = new Date().toISOString();
  const registro: SitioPublicadoRecord = {
    slug,
    titulo,
    actualizadoEn: ahora,
    paginas,
  };

  await kv.put(keySitio(slug), JSON.stringify(registro));

  // Actualiza el índice compacto usado por /sitemap.xml
  const indiceActualRaw = await kv.get(KEY_INDICE_SLUGS, { type: 'json' });
  const indiceActual: IndiceSitioItem[] = Array.isArray(indiceActualRaw)
    ? (indiceActualRaw as IndiceSitioItem[]).filter((x) => x && esSlugValido(x.slug))
    : [];

  const sinActual = indiceActual.filter((x) => x.slug !== slug);
  const nuevoIndice: IndiceSitioItem[] = [
    { slug, titulo, actualizadoEn: ahora },
    ...sinActual,
  ].slice(0, MAX_SITIOS_INDICE);

  await kv.put(KEY_INDICE_SLUGS, JSON.stringify(nuevoIndice));

  const origen = new URL(request.url).origin;
  const url = `${origen}/${slug}/`;

  return jsonResponse({
    ok: true,
    slug,
    url,
    actualizadoEn: ahora,
  });
}
