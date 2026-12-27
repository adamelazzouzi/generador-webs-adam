import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Home,
  Loader2,
  Lock,
  X,
} from 'lucide-react';
import type { Cliente, ClienteOverride, PaletaId, VarianteId } from '../types';
import { construirPaquetePublicacion } from '../lib/motorBridge';
import { esSlugReservado, limpiarSlug } from '../lib/rutasPublicas';

interface PublicarModalProps {
  abierto: boolean;
  sitio: Cliente;
  override: ClienteOverride;
  paletaId: PaletaId;
  variante: VarianteId;
  urlBase: string;
  onCerrar: () => void;
  onActualizarSlug: (nuevoSlug: string) => string;
  onVerEnApp: (slug: string) => void;
  onDescargarZip: () => void;
  onVolverInicio: () => void;
}

type EstadoModal =
  | 'confirmar'
  | 'publicando'
  | 'exito'
  | 'clave'
  | 'conflicto'
  | 'sin-kv'
  | 'error';

export function PublicarModal({
  abierto,
  sitio,
  override,
  paletaId,
  variante,
  urlBase,
  onCerrar,
  onActualizarSlug,
  onVerEnApp,
  onDescargarZip,
  onVolverInicio,
}: PublicarModalProps) {
  const [estado, setEstado] = useState<EstadoModal>('confirmar');
  const [slugInput, setSlugInput] = useState(sitio.slug);
  const [clavePublicacion, setClavePublicacion] = useState('');
  const [urlPublicada, setUrlPublicada] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    setEstado('confirmar');
    setSlugInput(sitio.slug);
    setUrlPublicada('');
    setMensajeError('');
    setCopiado(false);
  }, [abierto, sitio.slug]);

  useEffect(() => {
    if (!abierto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && estado !== 'publicando') onCerrar();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [abierto, estado, onCerrar]);

  if (!abierto) return null;

  const nombreSitio = override.nombre?.trim() || sitio.identidad.nombre;
  const baseLimpia = urlBase.replace(/\/+$/, '');
  const slugLimpio = limpiarSlug(slugInput) || sitio.slug;
  const urlPreview = `${baseLimpia}/${encodeURIComponent(slugLimpio)}/`;

  async function publicar(opciones: { sobreescribir?: boolean; claveOverride?: string } = {}) {
    const limpio = limpiarSlug(slugInput);
    if (!limpio || limpio.length < 2 || esSlugReservado(limpio)) {
      setMensajeError('Escribe una ruta corta válida (minúsculas, números y guiones).');
      setEstado('error');
      return;
    }

    setEstado('publicando');
    setMensajeError('');

    const slugFinal = onActualizarSlug(limpio);
    setSlugInput(slugFinal);

    const paquete = construirPaquetePublicacion(sitio, {
      slug: slugFinal,
      paletaId,
      variante,
      override,
      urlBase: baseLimpia,
    });

    const token = (opciones.claveOverride ?? clavePublicacion).trim();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const resp = await fetch('/api/publicar', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          slug: paquete.slug,
          titulo: paquete.titulo,
          sobreescribir: Boolean(opciones.sobreescribir),
          paginas: paquete.paginas,
        }),
      });

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setMensajeError(
          'El servidor de publicación aún no está activo en este entorno (funciona en Cloudflare Pages con KV conectado).',
        );
        setEstado('sin-kv');
        return;
      }

      const data = (await resp.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
        codigo?: string;
      };

      if (resp.status === 401 || data.codigo === 'CLAVE_REQUERIDA') {
        setMensajeError(data.error || 'Introduce el código de publicación.');
        setEstado('clave');
        return;
      }

      if (resp.status === 409 || data.codigo === 'SLUG_OCUPADO') {
        setMensajeError(
          data.error || `La dirección /${slugFinal}/ ya existe. Puedes cambiarla o sustituirla.`,
        );
        setEstado('conflicto');
        return;
      }

      if (resp.status === 503 || resp.status === 404 || data.codigo === 'KV_NO_CONFIGURADO') {
        setMensajeError(
          data.error || 'Falta conectar el espacio KV WEBGEN_SITES en Cloudflare Pages.',
        );
        setEstado('sin-kv');
        return;
      }

      if (!resp.ok || !data.ok || !data.url) {
        setMensajeError(data.error || 'No se pudo publicar la web. Inténtalo de nuevo.');
        setEstado('error');
        return;
      }

      setUrlPublicada(data.url);
      setClavePublicacion('');
      setEstado('exito');
    } catch {
      setMensajeError('No hay conexión con /api/publicar en este momento.');
      setEstado('sin-kv');
    }
  }

  async function copiarEnlace(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1800);
    } catch {
      // Silencioso si el navegador bloquea el portapapeles
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={estado === 'exito' ? 'Web publicada' : 'Publicar web'}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px] webgen-fade-in"
        onClick={() => {
          if (estado !== 'publicando') onCerrar();
        }}
      />

      <div className="relative w-full sm:max-w-md rounded-t-2xl sm:rounded-xl bg-[#FFFFFF] dark:bg-[#141518] border-t sm:border border-[#E4E4E7] dark:border-[#26282D] p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl webgen-sheet-up space-y-4">
        <button
          type="button"
          onClick={onCerrar}
          disabled={estado === 'publicando'}
          aria-label="Cerrar"
          className="absolute top-4 right-4 w-8 h-8 inline-flex items-center justify-center rounded-md text-[#71717A] hover:text-[#111315] dark:hover:text-[#F4F5F7] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] transition-colors cursor-pointer disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>

        {estado === 'confirmar' && (
          <>
            <div className="pr-8">
              <h2 className="text-[18px] font-semibold tracking-tight text-[#111315] dark:text-[#F4F5F7]">
                Publicar «{nombreSitio}»
              </h2>
              <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1 leading-relaxed">
                Al publicar, la web se guarda al instante en Cloudflare y cualquiera podrá abrirla con el enlace.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] block">
                Dirección pública
              </label>
              <div className="flex items-center rounded-md border border-[#E4E4E7] dark:border-[#26282D] overflow-hidden bg-[#FFFFFF] dark:bg-[#141518] focus-within:border-[#2563EB] dark:focus-within:border-[#60A5FA]">
                <span className="px-2.5 h-[38px] inline-flex items-center text-[12px] font-mono text-[#71717A] dark:text-[#848894] bg-[#F4F4F5] dark:bg-[#1C1E22] border-r border-[#E4E4E7] dark:border-[#26282D] shrink-0">
                  /
                </span>
                <input
                  value={slugInput}
                  onChange={(e) =>
                    setSlugInput(
                      e.target.value
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '')
                        .toLowerCase()
                        .replace(/[^a-z0-9-]+/g, '-')
                        .replace(/^-+/, '')
                        .slice(0, 48),
                    )
                  }
                  placeholder="mi-negocio"
                  className="flex-1 min-w-0 h-[38px] px-2.5 text-[13px] font-mono bg-transparent text-[#111315] dark:text-[#F4F5F7] focus:outline-none"
                />
              </div>
              <p className="text-[11.5px] font-mono text-[#71717A] dark:text-[#848894] break-all">
                {urlPreview}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => void publicar()}
                className="flex-1 h-[42px] rounded-md studio-btn-primary text-[13.5px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Acabé, publicar
              </button>
              <button
                type="button"
                onClick={onCerrar}
                className="h-[42px] px-4 rounded-md studio-btn-secondary text-[13px] font-medium cursor-pointer"
              >
                Seguir editando
              </button>
            </div>
          </>
        )}

        {estado === 'publicando' && (
          <div className="py-8 flex flex-col items-center text-center space-y-3">
            <Loader2 className="w-7 h-7 text-[#111315] dark:text-[#F4F5F7] animate-spin" />
            <div>
              <h2 className="text-[16px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                Publicando tu web…
              </h2>
              <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1 font-mono break-all">
                /{slugLimpio}/
              </p>
            </div>
          </div>
        )}

        {estado === 'exito' && (
          <>
            <div className="flex flex-col items-center text-center pt-1">
              <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 flex items-center justify-center mb-3 webgen-pop">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-[19px] font-semibold tracking-tight text-[#111315] dark:text-[#F4F5F7]">
                Tu web ya está publicada
              </h2>
              <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1.5 leading-relaxed">
                Ya se puede abrir desde cualquier móvil u ordenador con este enlace.
              </p>
            </div>

            <div className="rounded-lg border border-[#E4E4E7] dark:border-[#26282D] bg-[#FAFAFA] dark:bg-[#1C1E22] p-3 flex items-center gap-2">
              <span className="flex-1 min-w-0 font-mono text-[12px] text-[#111315] dark:text-[#F4F5F7] truncate">
                {urlPublicada}
              </span>
              <button
                type="button"
                onClick={() => void copiarEnlace(urlPublicada)}
                className="h-[32px] px-2.5 rounded-md studio-btn-secondary text-[12px] font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copiado ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiado ? 'Copiado' : 'Copiar'}
              </button>
            </div>

            <div className="space-y-2">
              <a
                href={urlPublicada}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-[42px] rounded-md studio-btn-primary text-[13.5px] font-medium inline-flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                Ver web publicada
              </a>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onCerrar();
                    onVerEnApp(slugLimpio);
                  }}
                  className="h-[38px] rounded-md studio-btn-secondary text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  Ver en la app
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCerrar();
                    onVolverInicio();
                  }}
                  className="h-[38px] rounded-md studio-btn-secondary text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5 shrink-0" />
                  Volver al inicio
                </button>
              </div>
            </div>

            <p className="text-[11.5px] text-[#71717A] dark:text-[#848894] text-center leading-relaxed">
              También se añadió a <span className="font-mono">/sitemap.xml</span> para que Google la vaya indexando en los próximos días.
            </p>
          </>
        )}

        {estado === 'clave' && (
          <>
            <div className="flex items-start gap-3 pr-8">
              <div className="w-9 h-9 rounded-lg bg-[#F4F4F5] dark:bg-[#1C1E22] border border-[#E4E4E7] dark:border-[#26282D] flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4 text-[#111315] dark:text-[#F4F5F7]" />
              </div>
              <div>
                <h2 className="text-[16px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                  Código de publicación
                </h2>
                <p className="text-[12.5px] text-[#52525B] dark:text-[#A1A1AA] mt-0.5 leading-relaxed">
                  {mensajeError}
                </p>
              </div>
            </div>

            <input
              type="password"
              value={clavePublicacion}
              onChange={(e) => setClavePublicacion(e.target.value)}
              placeholder="Escribe tu código privado"
              autoComplete="off"
              className="studio-input h-[40px] px-3 text-[13px]"
            />

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!clavePublicacion.trim()}
                onClick={() => void publicar({ claveOverride: clavePublicacion })}
                className="flex-1 h-[40px] rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
              >
                Publicar ahora
              </button>
              <button
                type="button"
                onClick={() => setEstado('confirmar')}
                className="px-4 h-[40px] rounded-md studio-btn-secondary text-[13px] font-medium cursor-pointer"
              >
                Atrás
              </button>
            </div>
          </>
        )}

        {estado === 'conflicto' && (
          <>
            <div className="pr-8">
              <h2 className="text-[17px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                Esa dirección ya existe
              </h2>
              <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1 leading-relaxed">
                {mensajeError}
              </p>
            </div>

            <input
              value={slugInput}
              onChange={(e) =>
                setSlugInput(
                  e.target.value
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toLowerCase()
                    .replace(/[^a-z0-9-]+/g, '-')
                    .replace(/^-+/, '')
                    .slice(0, 48),
                )
              }
              className="studio-input h-[38px] px-3 font-mono text-[13px]"
            />

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => void publicar()}
                className="flex-1 h-[40px] rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
              >
                Usar nueva ruta
              </button>
              <button
                type="button"
                onClick={() => void publicar({ sobreescribir: true })}
                className="h-[40px] px-4 rounded-md studio-btn-secondary text-[13px] font-medium cursor-pointer"
              >
                Sustituir la actual
              </button>
            </div>
          </>
        )}

        {(estado === 'sin-kv' || estado === 'error') && (
          <>
            <div className="pr-8">
              <h2 className="text-[17px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                {estado === 'sin-kv' ? 'Guardada en tu dispositivo' : 'No se pudo publicar'}
              </h2>
              <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1 leading-relaxed">
                {mensajeError}
              </p>
              {estado === 'sin-kv' && (
                <p className="text-[12px] text-[#71717A] dark:text-[#848894] mt-2 leading-relaxed">
                  Para activar el botón en Cloudflare Pages, ve a <strong>Settings → Bindings → Add → KV namespace</strong>, pon de nombre <span className="font-mono text-[#111315] dark:text-[#F4F5F7]">WEBGEN_SITES</span> y selecciona tu KV.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onCerrar();
                  onVerEnApp(slugLimpio);
                }}
                className="w-full h-[40px] rounded-md studio-btn-primary text-[13px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4 shrink-0" />
                Ver web en la app
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onCerrar();
                    onDescargarZip();
                  }}
                  className="h-[38px] rounded-md studio-btn-secondary text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  Descargar .zip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCerrar();
                    onVolverInicio();
                  }}
                  className="h-[38px] rounded-md studio-btn-secondary text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5 shrink-0" />
                  Volver al inicio
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
