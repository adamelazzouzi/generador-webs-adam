import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Globe, X } from 'lucide-react';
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
  const [barraMin, setBarraMin] = useState(false);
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
      document.title = 'Ruta no publicada — WebGen';
    }
    return () => {
      document.title = tituloAnterior;
    };
  }, [sitio, override, pagina]);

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
      <div className="min-h-dvh bg-[#FAFAFA] dark:bg-[#0D0E10] text-[#111315] dark:text-[#F4F5F7] flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="w-11 h-11 rounded-lg bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] flex items-center justify-center mb-4">
          <Globe className="w-5 h-5 text-[#71717A] dark:text-[#848894]" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight">/{slug} aún no está publicada</h1>
        <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-2 max-w-md leading-relaxed">
          Esta dirección todavía no existe como página estática ni está guardada en este navegador.
        </p>
        <p className="text-xs text-[#71717A] dark:text-[#848894] mt-3 max-w-md font-mono break-all">
          {urlPublicaSitio(urlBase, slug)}
        </p>
        <button
          type="button"
          onClick={onVolverAlGenerador}
          className="mt-6 inline-flex items-center gap-2 px-4 h-[38px] rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al panel
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-screen h-dvh bg-white">
      <iframe
        ref={iframeRef}
        key={`${sitio.id}-${pagina}`}
        title={override?.nombre || sitio.identidad.nombre}
        srcDoc={srcDoc}
        className="w-full h-full border-0 block bg-white"
        sandbox="allow-scripts allow-popups allow-top-navigation-by-user-activation"
      />

      {/* Control flotante para volver a WebGen (abajo a la izquierda para no chocar con el botón de contacto ni la cabecera) */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-40">
        {barraMin ? (
          <button
            type="button"
            onClick={onVolverAlGenerador}
            aria-label="Volver a WebGen"
            title="Volver a WebGen"
            className="w-11 h-11 rounded-full bg-[#111315]/88 hover:bg-[#111315] text-white border border-white/15 backdrop-blur-md shadow-lg inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        ) : (
          <div className="inline-flex items-center rounded-full bg-[#111315]/90 text-white border border-white/15 backdrop-blur-md shadow-xl overflow-hidden">
            <button
              type="button"
              onClick={onVolverAlGenerador}
              className="h-10 pl-2.5 pr-3.5 inline-flex items-center gap-2 text-[13px] font-medium hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <img
                src="/pwa-192x192.png"
                alt=""
                width={20}
                height={20}
                className="w-5 h-5 rounded-[4px] shrink-0"
              />
              <ArrowLeft className="w-3.5 h-3.5 shrink-0 opacity-85" />
              <span className="sm:hidden">Volver</span>
              <span className="hidden sm:inline">Volver a WebGen</span>
            </button>
            <button
              type="button"
              onClick={() => setBarraMin(true)}
              aria-label="Minimizar botón de volver"
              title="Minimizar"
              className="h-10 w-9 border-l border-white/12 inline-flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
