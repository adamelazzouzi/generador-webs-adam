import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowUp, Maximize2, RotateCcw, X } from 'lucide-react';
import {
  ETIQUETAS_VARIANTE,
  type Cliente,
  type ClienteOverride,
  type PaletaId,
  type VarianteId,
} from '../types';
import { PALETAS } from '../lib/tema';
import { renderHtmlDesdeMotor, type PaginaPreview } from '../lib/motorBridge';

interface DemoPreviewProps {
  cliente: Cliente;
  pagina: PaginaPreview;
  paletaId: PaletaId;
  variante: VarianteId;
  modo: 'demo' | 'prod';
  dispositivo: 'escritorio' | 'tablet' | 'movil';
  urlBase: string;
  override?: ClienteOverride;
  alto?: string;
  altoClassName?: string;
  headerExtra?: ReactNode;
  modoSimpleMovil?: boolean;
  permitirPantallaCompleta?: boolean;
  mostrarDockMovil?: boolean;
  onCambiarPagina?: (pagina: PaginaPreview) => void;
  onCambiarVariante?: (variante: VarianteId) => void;
  onCambiarPaleta?: (paletaId: PaletaId) => void;
}

const ANCHOS: Record<'escritorio' | 'tablet' | 'movil', { clase: string; label: string }> = {
  escritorio: { clase: 'w-full', label: '100%' },
  tablet: { clase: 'max-w-[768px] w-full', label: '768px' },
  movil: { clase: 'max-w-[390px] w-full', label: '390px' },
};

const PAGINAS_OPCIONES: Array<{ id: PaginaPreview; label: string }> = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'aviso-legal', label: 'Aviso legal' },
  { id: 'privacidad', label: 'Privacidad' },
  { id: 'cookies', label: 'Cookies' },
  { id: '404', label: 'Error 404' },
];

const PAGINAS_VALIDAS = new Set<PaginaPreview>([
  'inicio',
  'aviso-legal',
  'privacidad',
  'cookies',
  '404',
]);

export function DemoPreview({
  cliente,
  pagina,
  paletaId,
  variante,
  modo,
  dispositivo,
  urlBase,
  override,
  alto,
  altoClassName,
  headerExtra,
  modoSimpleMovil = false,
  permitirPantallaCompleta = true,
  mostrarDockMovil = false,
  onCambiarPagina,
  onCambiarVariante,
  onCambiarPaleta,
}: DemoPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const fullIframeRef = useRef<HTMLIFrameElement | null>(null);
  const [pantallaCompleta, setPantallaCompleta] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [paginaInterna, setPaginaInterna] = useState<PaginaPreview>(pagina);

  useEffect(() => {
    setPaginaInterna(pagina);
  }, [pagina]);

  const paginaActiva = onCambiarPagina ? pagina : paginaInterna;

  function irAPagina(next: PaginaPreview) {
    if (onCambiarPagina) onCambiarPagina(next);
    else setPaginaInterna(next);
  }

  useEffect(() => {
    function manejarMensaje(ev: MessageEvent) {
      const esOrigenValido =
        ev.source === iframeRef.current?.contentWindow ||
        ev.source === fullIframeRef.current?.contentWindow;
      if (!esOrigenValido) return;
      const data = ev.data;
      if (data && data.type === 'webgen-preview-nav' && PAGINAS_VALIDAS.has(data.pagina)) {
        irAPagina(data.pagina as PaginaPreview);
      }
    }
    window.addEventListener('message', manejarMensaje);
    return () => window.removeEventListener('message', manejarMensaje);
  });

  useEffect(() => {
    if (!pantallaCompleta) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPantallaCompleta(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [pantallaCompleta]);

  const srcDoc = useMemo(
    () =>
      renderHtmlDesdeMotor(cliente, {
        pagina: paginaActiva,
        modo,
        paletaId,
        variante,
        override,
        urlBase,
        inlineParaIframe: true,
      }),
    [cliente, paginaActiva, modo, paletaId, variante, override, urlBase],
  );

  function subirArriba() {
    const target = pantallaCompleta ? fullIframeRef.current : iframeRef.current;
    target?.contentWindow?.postMessage({ type: 'webgen-preview-scroll-top' }, '*');
  }

  function recargar() {
    setReloadKey((k) => k + 1);
  }

  const ancho = modoSimpleMovil ? { clase: 'w-full', label: '' } : ANCHOS[dispositivo];
  const nombreSitio = override?.nombre || cliente.identidad.nombre;
  const nombrePagina =
    PAGINAS_OPCIONES.find((p) => p.id === paginaActiva)?.label || 'Inicio';
  const urlVisible =
    modo === 'prod' && (override?.dominio || cliente.seo.dominio)
      ? `${(override?.dominio || cliente.seo.dominio).replace(/\/$/, '')}/${paginaActiva === 'inicio' ? '' : `${paginaActiva}.html`}`
      : `${urlBase.replace(/\/$/, '')}/${cliente.slug}/${paginaActiva === 'inicio' ? '' : `${paginaActiva}.html`}`;

  const heightClass =
    altoClassName || (!alto ? 'h-[65dvh] min-h-[420px] max-h-[760px] lg:h-[720px]' : '');

  const tieneControlesRapidos = Boolean(onCambiarVariante || onCambiarPaleta);

  const renderDockRapido = (compacto = false) =>
    tieneControlesRapidos ? (
      <div
        className={`bg-[#FFFFFF] dark:bg-[#141518] border-t border-[#E4E4E7] dark:border-[#26282D] ${
          compacto ? 'px-3 py-2 space-y-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]' : 'px-3 py-2.5 space-y-2.5'
        }`}
      >
        {onCambiarVariante && (
          <div className="grid grid-cols-4 gap-1.5">
            {(Object.entries(ETIQUETAS_VARIANTE) as Array<[VarianteId, string]>).map(([id, label]) => {
              const activo = variante === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onCambiarVariante(id)}
                  className={`h-[34px] px-1 rounded border text-[11px] font-medium transition-colors truncate ${
                    activo
                      ? 'border-[#111315] dark:border-[#F4F5F7] bg-[#111315] dark:bg-[#F4F5F7] text-[#FFFFFF] dark:text-[#111315]'
                      : 'border-[#E4E4E7] dark:border-[#26282D] bg-[#FAFAFA] dark:bg-[#1C1E22] text-[#52525B] dark:text-[#A1A1AA]'
                  }`}
                >
                  {label.replace(' oscuro', '').replace(' full', '')}
                </button>
              );
            })}
          </div>
        )}

        {onCambiarPaleta && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#71717A] dark:text-[#848894] shrink-0">
              Color
            </span>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              {Object.values(PALETAS).map((p) => {
                const activo = paletaId === p.id && !override?.acentoPersonalizado;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onCambiarPaleta(p.id)}
                    aria-label={`Paleta ${p.nombre}`}
                    title={p.nombre}
                    className={`w-6 h-6 rounded-full border shrink-0 transition-transform ${
                      activo
                        ? 'ring-2 ring-[#111315] dark:ring-[#F4F5F7] ring-offset-1 ring-offset-[#FFFFFF] dark:ring-offset-[#141518] scale-105 border-white'
                        : 'border-black/15 dark:border-white/20'
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${p.primario} 50%, ${p.acento} 50%)`,
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    ) : null;

  return (
    <>
      <div
        className={`mx-auto min-w-0 max-w-full rounded-md border border-[#E4E4E7] dark:border-[#26282D] bg-[#FFFFFF] dark:bg-[#141518] overflow-hidden shadow-xs transition-[opacity] duration-150 ${ancho.clase}`}
      >
        <div className="px-2.5 sm:px-3 h-[36px] border-b border-[#E4E4E7] dark:border-[#26282D] bg-[#FAFAFA] dark:bg-[#1C1E22] flex items-center justify-between gap-2 text-[11px] text-[#71717A] dark:text-[#848894]">
          {modoSimpleMovil ? (
            <span className="font-medium text-[#111315] dark:text-[#F4F5F7] truncate min-w-0">
              {nombrePagina} · {modo === 'prod' ? 'Producción' : 'Borrador'}
            </span>
          ) : (
            <span className="font-mono truncate min-w-0">{urlVisible}</span>
          )}

          <div className="flex items-center gap-1 shrink-0">
            {headerExtra}
            {!modoSimpleMovil && ancho.label && (
              <span className="font-mono tabular-nums mr-1">{ancho.label}</span>
            )}
            <button
              type="button"
              onClick={subirArriba}
              aria-label="Volver arriba en la vista previa"
              title="Subir"
              className="w-7 h-7 flex items-center justify-center rounded text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#E4E4E7]/70 dark:hover:bg-[#26282D] cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={recargar}
              aria-label="Recargar vista previa"
              title="Recargar"
              className="w-7 h-7 flex items-center justify-center rounded text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#E4E4E7]/70 dark:hover:bg-[#26282D] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            {permitirPantallaCompleta && (
              <button
                type="button"
                onClick={() => setPantallaCompleta(true)}
                aria-label="Ampliar vista previa"
                title="Pantalla completa"
                className="inline-flex items-center gap-1 h-7 px-2 rounded border border-[#E4E4E7] dark:border-[#26282D] bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] text-[11px] font-medium cursor-pointer"
              >
                <Maximize2 className="w-3 h-3 shrink-0" />
                {modoSimpleMovil && <span>Ampliar</span>}
              </button>
            )}
          </div>
        </div>

        <iframe
          key={`${paginaActiva}-${reloadKey}`}
          ref={iframeRef}
          title={`Vista previa de ${nombreSitio}`}
          srcDoc={srcDoc}
          className={`w-full border-0 block bg-white ${heightClass}`}
          style={!altoClassName && alto ? { height: alto } : undefined}
          sandbox="allow-scripts allow-popups"
        />

        {mostrarDockMovil && renderDockRapido(false)}
      </div>

      {pantallaCompleta && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista previa a pantalla completa de ${nombreSitio}`}
          className="fixed inset-0 z-50 bg-[#FFFFFF] dark:bg-[#0D0E10] flex flex-col"
        >
          <div className="px-3 py-2 border-b border-[#E4E4E7] dark:border-[#26282D] bg-[#FAFAFA] dark:bg-[#141518] flex items-center justify-between gap-2 pt-[calc(0.5rem+env(safe-area-inset-top))] shrink-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <select
                value={paginaActiva}
                onChange={(e) => irAPagina(e.target.value as PaginaPreview)}
                aria-label="Cambiar página"
                className="studio-input h-[34px] w-auto px-2.5 text-[12px] font-medium shrink-0"
              >
                {PAGINAS_OPCIONES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <span className="text-[12px] font-semibold text-[#111315] dark:text-[#F4F5F7] truncate hidden min-[400px]:inline">
                {nombreSitio}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={subirArriba}
                aria-label="Volver arriba"
                title="Subir"
                className="w-8 h-8 flex items-center justify-center rounded-md studio-btn-secondary cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={recargar}
                aria-label="Recargar página"
                title="Recargar"
                className="w-8 h-8 flex items-center justify-center rounded-md studio-btn-secondary cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPantallaCompleta(false)}
                aria-label="Cerrar pantalla completa"
                className="inline-flex items-center gap-1 h-8 px-3 rounded-md studio-btn-primary text-[12px] font-medium cursor-pointer"
              >
                <X className="w-3.5 h-3.5 shrink-0" />
                <span>Cerrar</span>
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 bg-white">
            <iframe
              key={`full-${paginaActiva}-${reloadKey}`}
              ref={fullIframeRef}
              title={`Vista previa completa de ${nombreSitio}`}
              srcDoc={srcDoc}
              className="w-full h-full border-0 block bg-white"
              sandbox="allow-scripts allow-popups"
            />
          </div>

          {tieneControlesRapidos && renderDockRapido(true)}
        </div>
      )}
    </>
  );
}
