/**
 * Utilidades compartidas y tipos mínimos para Cloudflare Pages Functions (KV: WEBGEN_SITES).
 * Sin dependencias externas ni secretos incrustados.
 */

export interface KVNamespaceLike {
  get(key: string, options?: { type?: 'text' | 'json' }): Promise<unknown>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface EnvCloudflare {
  WEBGEN_SITES?: KVNamespaceLike;
  PUBLISH_SECRET?: string;
}

export interface PagesContextLike<P = Record<string, string | string[] | undefined>> {
  request: Request;
  env: EnvCloudflare;
  params: P;
  next: () => Promise<Response>;
}

export type PaginaPublicada = 'inicio' | 'aviso-legal' | 'privacidad' | 'cookies' | '404';

export interface SitioPublicadoRecord {
  slug: string;
  titulo: string;
  actualizadoEn: string;
  paginas: Partial<Record<PaginaPublicada, string>>;
}

export interface IndiceSitioItem {
  slug: string;
  titulo: string;
  actualizadoEn: string;
}

export const SLUGS_RESERVADOS_EDGE = new Set([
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
  'registerSW.js',
  'icon.svg',
  'apple-touch-icon.png',
  'pwa-192x192.png',
  'pwa-512x512.png',
  'pwa-maskable-512x512.png',
  '_headers',
  '_redirects',
  '404',
  '404.html',
]);

export const CLAVES_PAGINA_VALIDAS: readonly PaginaPublicada[] = [
  'inicio',
  'aviso-legal',
  'privacidad',
  'cookies',
  '404',
];

export const ARCHIVO_A_PAGINA: Record<string, PaginaPublicada> = {
  '': 'inicio',
  'index.html': 'inicio',
  'aviso-legal.html': 'aviso-legal',
  'privacidad.html': 'privacidad',
  'cookies.html': 'cookies',
  '404.html': '404',
};

export const KEY_INDICE_SLUGS = 'index:slugs';
export const MAX_BYTES_PAGINA = 1_500_000;
export const MAX_BYTES_TOTAL = 3_500_000;
export const MAX_SITIOS_INDICE = 2000;

export function keySitio(slug: string): string {
  return `site:${slug}`;
}

export function esSlugValido(slug: string): boolean {
  if (!slug || typeof slug !== 'string') return false;
  if (!/^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?$/.test(slug)) return false;
  return !SLUGS_RESERVADOS_EDGE.has(slug);
}

export function escaparXml(texto: string): string {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function htmlSitioResponse(html: string, status = 200): Response {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=60, s-maxage=300',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Content-Security-Policy':
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'none'; form-action 'none'; frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
    },
  });
}

export function esMismoOrigen(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {
    const reqUrl = new URL(request.url);
    const originUrl = new URL(origin);
    return originUrl.origin === reqUrl.origin;
  } catch {
    return false;
  }
}

export function compararConstante(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  const max = Math.max(ba.length, bb.length);
  let diff = ba.length ^ bb.length;
  for (let i = 0; i < max; i++) {
    diff |= (ba[i] ?? 0) ^ (bb[i] ?? 0);
  }
  return diff === 0;
}

export function leerBearer(request: Request): string {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.toLowerCase().startsWith('bearer ')) return '';
  return auth.slice(7).trim();
}
