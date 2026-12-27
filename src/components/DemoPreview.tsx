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

  // Sincronizar si el padre cambia la página externamente
  useEffect(() => {
    setPaginaInterna(pagina);
  }, [pagina]);

  const paginaActiva = onCambiarPagina ? pagina : paginaInterna;

  function irAPagina(next: PaginaPreview) {
    if (onCambiarPagina) onCambiarPagina(next);
    else setPaginaInterna(next);
  }

  // Escuchar clics de navegación interna enviados por el iframe (sandbox seguro)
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

  // Bloquear scroll del fondo y permitir Escape en modo pantalla completa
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
        className={`bg-white border-t border-slate-200 ${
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
                  className={`min-h-[36px] px-1 rounded-md border text-[11px] font-medium transition-colors truncate ${
                    activo
                      ? 'border-blue-700 bg-blue-50 text-blue-800 font-semibold'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {label.replace(' técnico', '').replace(' oscuro', '').replace(' full', '')}
                </button>
              );
            })}
          </div>
        )}

        {onCambiarPaleta && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 shrink-0">Color</span>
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
                    className={`w-7 h-7 rounded-full border shrink-0 flex items-center justify-center transition-transform ${
                      activo ? 'ring-2 ring-blue-700 ring-offset-1 scale-105 border-white' : 'border-black/15'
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
        className={`mx-auto min-w-0 max-w-full rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm transition-all duration-200 ${ancho.clase}`}
      >
        <div className="px-2.5 sm:px-3.5 py-2 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-500">
          {modoSimpleMovil ? (
            <span className="font-medium text-slate-700 truncate min-w-0">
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
              title="Volver arriba"
              className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-md text-slate-600 hover:bg-slate-200/70 active:bg-slate-200"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={recargar}
              aria-label="Recargar vista previa"
              title="Recargar"
              className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center rounded-md text-slate-600 hover:bg-slate-200/70 active:bg-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            {permitirPantallaCompleta && (
              <button
                type="button"
                onClick={() => setPantallaCompleta(true)}
                aria-label="Abrir vista previa a pantalla completa"
                title="Pantalla completa"
                className="inline-flex items-center gap-1 h-8 sm:h-7 px-2 rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 active:bg-slate-200 text-[11px] font-medium"
              >
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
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

      {/* Modal de vista previa real a pantalla completa */}
      {pantallaCompleta && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista previa a pantalla completa de ${nombreSitio}`}
          className="fixed inset-0 z-50 bg-white flex flex-col"
        >
          <div className="px-3 py-2 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2 pt-[calc(0.5rem+env(safe-area-inset-top))] shrink-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <select
                value={paginaActiva}
                onChange={(e) => irAPagina(e.target.value as PaginaPreview)}
                aria-label="Cambiar página"
                className="min-h-[38px] text-xs font-medium rounded-md border border-slate-200 bg-white px-2.5 text-slate-800 shrink-0"
              >
                {PAGINAS_OPCIONES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <span className="text-xs font-semibold text-slate-700 truncate hidden min-[400px]:inline">
                {nombreSitio}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={subirArriba}
                aria-label="Volver arriba"
                title="Volver arriba"
                className="w-9 h-9 flex items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 active:bg-slate-100"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={recargar}
                aria-label="Recargar página"
                title="Recargar"
                className="w-9 h-9 flex items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 active:bg-slate-100"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPantallaCompleta(false)}
                aria-label="Cerrar pantalla completa"
                className="inline-flex items-center gap-1 h-9 px-3 rounded-md bg-slate-900 text-white text-xs font-semibold active:bg-slate-800"
              >
                <X className="w-4 h-4 shrink-0" />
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
