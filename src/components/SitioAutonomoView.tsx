import { useEffect, useMemo, useRef } from 'react';
import { ArrowLeft, Globe } from 'lucide-react';
import type { Cliente, ClienteOverride, VarianteId } from '../types';
import { renderHtmlDesdeMotor, type PaginaPreview } from '../lib/motorBridge';
import { construirPathnameSitio, urlPublicaSitio } from '../lib/rutasPublicas';

interface SitioAutonomoViewProps {
  slug: string;
  pagina: PaginaPreview;
  sitio: Cliente | null;
  override?: ClienteOverride;
  urlBase: string;
  onCambiarPagina: (pagina: PaginaPreview, reemplazar?: boolean) => void;
  onVolverAlGenerador: () => void;
}

const PAGINAS_VALIDAS = new Set<PaginaPreview>([
  'inicio',
  'aviso-legal',
  'privacidad',
  'cookies',
  '404',
]);

export function SitioAutonomoView({
  slug,
  pagina,
  sitio,
  override,
  urlBase,
  onCambiarPagina,
  onVolverAlGenerador,
}: SitioAutonomoViewProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const srcDoc = useMemo(() => {
    if (!sitio) return '';
    const paletaId = override?.paletaId || sitio.tema.paletaId;
    const variante = (override?.variante || sitio.tema.variante || 'editorial') as VarianteId;
    return renderHtmlDesdeMotor(sitio, {
      pagina,
      modo: 'prod',
      paletaId,
      variante,
      override,
      urlBase: urlPublicaSitio(urlBase, sitio.slug),
      inlineParaIframe: true,
    });
  }, [sitio, override, pagina, urlBase]);

  // Actualizar título del navegador al de la web generada
  useEffect(() => {
    const tituloAnterior = document.title;
    if (sitio) {
      const nombre = override?.nombre?.trim() || sitio.identidad.nombre;
      const seoTitulo = override?.seoTitulo?.trim() || sitio.seo.titulo?.trim();
      const sufijo =
        pagina === 'aviso-legal'
          ? 'Aviso legal'
          : pagina === 'privacidad'
            ? 'Política de privacidad'
            : pagina === 'cookies'
              ? 'Política de cookies'
              : pagina === '404'
                ? 'No encontrado'
                : '';
      document.title = sufijo ? `${sufijo} — ${nombre}` : seoTitulo || nombre;
    } else {
      document.title = `Ruta no publicada — Web Generator`;
    }
    return () => {
      document.title = tituloAnterior;
    };
  }, [sitio, override, pagina]);

  // Escuchar navegación interna entre páginas de la web autónoma
  useEffect(() => {
    function manejarMensaje(ev: MessageEvent) {
      if (ev.source !== iframeRef.current?.contentWindow) return;
      const data = ev.data;
      if (data && data.type === 'webgen-preview-nav' && PAGINAS_VALIDAS.has(data.pagina)) {
        const nextPagina = data.pagina as PaginaPreview;
        const nextPath = construirPathnameSitio(slug, nextPagina);
        if (window.location.pathname !== nextPath) {
          window.history.pushState(null, '', nextPath);
        }
        onCambiarPagina(nextPagina);
      }
    }
    window.addEventListener('message', manejarMensaje);
    return () => window.removeEventListener('message', manejarMensaje);
  }, [slug, onCambiarPagina]);

  if (!sitio) {
    return (
      <div className="min-h-dvh bg-slate-50 text-slate-900 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-4">
          <Globe className="w-5 h-5 text-slate-500" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          /{slug} aún no está publicada
        </h1>
        <p className="text-sm text-slate-500 mt-2 max-w-md leading-relaxed">
          Esta dirección todavía no existe como web estática en Cloudflare Pages ni en la biblioteca de este navegador.
        </p>
        <p className="text-xs text-slate-400 mt-3 max-w-md font-mono break-all">
          {urlPublicaSitio(urlBase, slug)}
        </p>
        <button
          type="button"
          onClick={onVolverAlGenerador}
          className="mt-6 inline-flex items-center gap-2 px-4 min-h-[42px] rounded-md bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Ir a Web Generator
        </button>
      </div>
    );
  }

  return (
    <iframe
      ref={iframeRef}
      key={`${sitio.id}-${pagina}`}
      title={override?.nombre || sitio.identidad.nombre}
      srcDoc={srcDoc}
      className="fixed inset-0 w-screen h-dvh border-0 block bg-white"
      sandbox="allow-scripts allow-popups allow-top-navigation-by-user-activation"
    />
  );
}
