import {
  esSlugValido,
  htmlSitioResponse,
  keySitio,
  type PagesContextLike,
  type SitioPublicadoRecord,
} from './_shared';

export async function onRequestGet(
  context: PagesContextLike<{ slug?: string | string[] }>,
): Promise<Response> {
  const slugParam = Array.isArray(context.params.slug)
    ? context.params.slug[0]
    : context.params.slug;
  const slug = String(slugParam || '').trim().toLowerCase();

  if (!esSlugValido(slug) || !context.env.WEBGEN_SITES) {
    return context.next();
  }

  const registro = (await context.env.WEBGEN_SITES.get(keySitio(slug), {
    type: 'json',
  })) as SitioPublicadoRecord | null;

  if (!registro || !registro.paginas?.inicio) {
    // Si no está publicado en KV, dejar pasar a la SPA (ejemplos integrados y borradores locales)
    return context.next();
  }

  const reqUrl = new URL(context.request.url);
  if (!reqUrl.pathname.endsWith('/')) {
    reqUrl.pathname = `${reqUrl.pathname}/`;
    return Response.redirect(reqUrl.toString(), 301);
  }

  return htmlSitioResponse(registro.paginas.inicio, 200);
}
