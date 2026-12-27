import {
  ARCHIVO_A_PAGINA,
  esSlugValido,
  htmlSitioResponse,
  keySitio,
  type PagesContextLike,
  type SitioPublicadoRecord,
} from '../_shared';

export async function onRequestGet(
  context: PagesContextLike<{ slug?: string | string[]; archivo?: string | string[] }>,
): Promise<Response> {
  const slugParam = Array.isArray(context.params.slug)
    ? context.params.slug[0]
    : context.params.slug;
  const archivoParam = Array.isArray(context.params.archivo)
    ? context.params.archivo[0]
    : context.params.archivo;

  const slug = String(slugParam || '').trim().toLowerCase();
  const archivo = String(archivoParam || '').trim().toLowerCase();
  const pagina = ARCHIVO_A_PAGINA[archivo];

  if (!esSlugValido(slug) || !pagina || !context.env.WEBGEN_SITES) {
    return context.next();
  }

  const registro = (await context.env.WEBGEN_SITES.get(keySitio(slug), {
    type: 'json',
  })) as SitioPublicadoRecord | null;

  const html = registro?.paginas?.[pagina];
  if (!registro || !html) {
    if (registro?.paginas?.['404']) {
      return htmlSitioResponse(registro.paginas['404'], 404);
    }
    return context.next();
  }

  return htmlSitioResponse(html, pagina === '404' ? 404 : 200);
}
