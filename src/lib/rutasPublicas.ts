import type { Cliente } from '../types';
import type { PaginaPreview } from './motorBridge';

export const URL_BASE_DEFECTO = 'https://generador-webs-adam.pages.dev';

const SLUGS_RESERVADOS = new Set([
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

const PAGINAS_POR_ARCHIVO: Record<string, PaginaPreview> = {
  '': 'inicio',
  'index.html': 'inicio',
  'aviso-legal.html': 'aviso-legal',
  'privacidad.html': 'privacidad',
  'cookies.html': 'cookies',
  '404.html': '404',
};

export function limpiarSlug(texto = ''): string {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function esSlugReservado(slug: string): boolean {
  return !slug || SLUGS_RESERVADOS.has(slug.toLowerCase());
}

export function resolverSlugUnico(
  deseado: string,
  clientes: Cliente[],
  excluirId?: string,
): string {
  let base = limpiarSlug(deseado);
  if (!base || esSlugReservado(base)) {
    base = base ? `sitio-${base}` : 'web';
  }
  const usados = new Set(
    clientes.filter((c) => c.id !== excluirId).map((c) => c.slug.toLowerCase()),
  );
  if (!usados.has(base) && !esSlugReservado(base)) return base;
  let contador = 2;
  while (usados.has(`${base}-${contador}`) || esSlugReservado(`${base}-${contador}`)) {
    contador++;
  }
  return `${base}-${contador}`;
}

export interface RutaSitioResuelta {
  slug: string;
  pagina: PaginaPreview;
}

export function parsearRutaSitio(pathname: string): RutaSitioResuelta | null {
  const limpio = String(pathname || '/').split('?')[0].split('#')[0];
  if (!limpio || limpio === '/' || limpio === '/index.html') return null;

  const partes = limpio.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  if (partes.length === 0 || partes.length > 2) return null;

  const slug = partes[0].toLowerCase();
  if (esSlugReservado(slug) || slug.includes('.')) return null;

  const archivo = (partes[1] || '').toLowerCase();
  const pagina = PAGINAS_POR_ARCHIVO[archivo];
  if (!pagina) return null;

  return { slug, pagina };
}

export function construirPathnameSitio(slug: string, pagina: PaginaPreview = 'inicio'): string {
  const s = encodeURIComponent(slug);
  if (pagina === 'inicio') return `/${s}`;
  return `/${s}/${pagina}.html`;
}

export function urlPublicaSitio(
  urlBase: string,
  slug: string,
  pagina: PaginaPreview = 'inicio',
): string {
  const base = (urlBase || URL_BASE_DEFECTO).replace(/\/+$/, '');
  return `${base}${construirPathnameSitio(slug, pagina)}`;
}
