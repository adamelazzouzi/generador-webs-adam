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
    <>
      <div className="webgen-standalone-shell">
        <iframe
          ref={iframeRef}
          key={`${sitio.id}-${pagina}`}
          title={override?.nombre || sitio.identidad.nombre}
          srcDoc={srcDoc}
          className="webgen-standalone-iframe"
          sandbox="allow-scripts allow-popups allow-top-navigation-by-user-activation"
        />
      </div>

      {/* Control flotante fuera del contenedor del iframe para evitar que iOS/WebKit lo tape */}
      <div className="webgen-return-floating">
        {barraMin ? (
          <button
            type="button"
            onClick={onVolverAlGenerador}
            aria-label="Volver a WebGen"
            title="Volver a WebGen"
            className="webgen-return-pill webgen-return-pill-btn w-11 h-11 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        ) : (
          <div className="webgen-return-pill inline-flex items-center rounded-full overflow-hidden">
            <button
              type="button"
              onClick={onVolverAlGenerador}
              className="webgen-return-pill-btn h-10 pl-2.5 pr-3.5 inline-flex items-center gap-2 text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <img
                src="/pwa-192x192.png"
                alt=""
                width={20}
                height={20}
                className="w-5 h-5 rounded-[4px] shrink-0"
              />
              <ArrowLeft className="w-3.5 h-3.5 shrink-0 opacity-90" />
              <span className="sm:hidden">Volver</span>
              <span className="hidden sm:inline">Volver a WebGen</span>
            </button>
            <button
              type="button"
              onClick={() => setBarraMin(true)}
              aria-label="Minimizar botón de volver"
              title="Minimizar"
              className="webgen-return-pill-divider h-10 w-9 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
