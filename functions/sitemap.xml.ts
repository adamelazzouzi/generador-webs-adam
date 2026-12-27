import {
  KEY_INDICE_SLUGS,
  esSlugValido,
  escaparXml,
  type IndiceSitioItem,
  type PagesContextLike,
} from './_shared';

export async function onRequestGet(context: PagesContextLike): Promise<Response> {
  const origen = new URL(context.request.url).origin;
  const urls: Array<{ loc: string; lastmod?: string }> = [{ loc: `${origen}/` }];

  if (context.env.WEBGEN_SITES) {
    const raw = await context.env.WEBGEN_SITES.get(KEY_INDICE_SLUGS, { type: 'json' });
    if (Array.isArray(raw)) {
      const vistos = new Set<string>();
      for (const item of raw as IndiceSitioItem[]) {
        if (!item || !esSlugValido(item.slug) || vistos.has(item.slug)) continue;
        vistos.add(item.slug);
        const lastmod =
          typeof item.actualizadoEn === 'string' && /^\d{4}-\d{2}-\d{2}/.test(item.actualizadoEn)
            ? item.actualizadoEn.slice(0, 10)
            : undefined;
        urls.push({ loc: `${origen}/${item.slug}/`, lastmod });
      }
    }
  }

  const xmlItems = urls
    .map(
      (u) =>
        `  <url><loc>${escaparXml(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlItems}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
