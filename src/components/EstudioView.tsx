import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  Monitor,
  Plus,
  RotateCcw,
  Shuffle,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ETIQUETAS_VARIANTE,
  type Cliente,
  type ClienteOverride,
  type ContenidoEditable,
  type DensidadId,
  type EstiloBordeId,
  type FaqItem,
  type GaleriaItem,
  type MetricaItem,
  type PaletaId,
  type SeccionesConfig,
  type ServicioItem,
  type TarifaItem,
  type TestimonioItem,
  type TexturaFondoId,
  type TipografiaId,
  type VarianteId,
} from '../types';
import {
  ETIQUETAS_IMAGEN,
  IMAGEN_MAP,
  crearOverrideVacio,
  generarZipProduccionEnNavegador,
  generarZipPublicacionPages,
  inspeccionarSitio,
  obtenerDefaultsContenido,
  renderHtmlDesdeMotor,
  type PaginaPreview,
} from '../lib/motorBridge';
import { DENSIDADES, ESTILOS_BORDE, PALETAS, TEXTURAS_FONDO, TIPOGRAFIAS, esHexValido } from '../lib/tema';
import { urlPublicaSitio } from '../lib/rutasPublicas';
import {
  construirOverrideJson,
  construirSitioExportJson,
  descargarArchivo,
  descargarBlob,
  validarModoProd,
} from '../lib/htmlExport';
import { optimizarImagenCliente } from '../lib/imageOptimizer';
import { useViewport } from '../lib/useViewport';
import { DemoPreview } from './DemoPreview';
import { PublicarModal } from './PublicarModal';

type TabEstudio = 'diseno' | 'contenido' | 'secciones' | 'seo' | 'inspector';

interface EstudioViewProps {
  sitios: Cliente[];
  sitioActivo: Cliente;
  overrideActual?: ClienteOverride;
  urlBase: string;
  onSeleccionarSitio: (id: string) => void;
  onActualizarOverride: (id: string, next: ClienteOverride) => void;
  onActualizarSlug: (id: string, nuevoSlug: string) => string;
  onAbrirWebSola: (slug: string, pagina?: PaginaPreview) => void;
  onRestablecerOverride: (id: string) => void;
  onVolverInicio: () => void;
}

const PAGINAS: Array<{ id: PaginaPreview; label: string }> = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'aviso-legal', label: 'Aviso legal' },
  { id: 'privacidad', label: 'Privacidad' },
  { id: 'cookies', label: 'Cookies' },
  { id: '404', label: 'Error 404' },
];

function GrupoInspector({
  titulo,
  abiertoPorDefecto = false,
  meta,
  children,
}: {
  titulo: string;
  abiertoPorDefecto?: boolean;
  meta?: string;
  children: React.ReactNode;
}) {
  return (
    <details
      open={abiertoPorDefecto}
      className="studio-inspector-group border-b border-[#E4E4E7] dark:border-[#26282D] last:border-b-0"
    >
      <summary className="flex items-center justify-between gap-2 px-4 py-3 text-[12px] font-semibold text-[#111315] dark:text-[#F4F5F7] hover:bg-[#FAFAFA] dark:hover:bg-[#1C1E22]/60 transition-colors">
        <span className="truncate">{titulo}</span>
        <span className="inline-flex items-center gap-1.5 shrink-0">
          {meta && (
            <span className="text-[11px] font-normal text-[#71717A] dark:text-[#848894] tabular-nums">
              {meta}
            </span>
          )}
          <ChevronDown className="studio-chevron w-3.5 h-3.5 text-[#71717A] dark:text-[#848894] transition-transform duration-150" />
        </span>
      </summary>
      <div className="px-4 pb-4 pt-1 space-y-3">{children}</div>
    </details>
  );
}

export function EstudioView({
  sitios,
  sitioActivo,
  overrideActual,
  urlBase,
  onSeleccionarSitio,
  onActualizarOverride,
  onActualizarSlug,
  onAbrirWebSola,
  onRestablecerOverride,
  onVolverInicio,
}: EstudioViewProps) {
  const { esMovil, esTablet, esEscritorio } = useViewport();
  const [tab, setTab] = useState<TabEstudio>('diseno');
  const [panelMovil, setPanelMovil] = useState<'editor' | 'preview'>('editor');
  const [pagina, setPagina] = useState<PaginaPreview>('inicio');
  const [modo, setModo] = useState<'demo' | 'prod'>('demo');
  const [dispositivo, setDispositivo] = useState<'escritorio' | 'tablet' | 'movil'>('escritorio');
  const [confirmarReset, setConfirmarReset] = useState(false);
  const [estadoMsg, setEstadoMsg] = useState('');
  const [exportando, setExportando] = useState(false);
  const [slugBorrador, setSlugBorrador] = useState(sitioActivo.slug);
  const [copiadoUrl, setCopiadoUrl] = useState(false);
  const [publicarAbierto, setPublicarAbierto] = useState(false);

  useEffect(() => {
    setSlugBorrador(sitioActivo.slug);
  }, [sitioActivo.id, sitioActivo.slug]);

  const urlSitioPublica = urlPublicaSitio(urlBase, sitioActivo.slug);

  const dispositivoEfectivo: 'escritorio' | 'tablet' | 'movil' = esMovil
    ? 'movil'
    : esTablet && dispositivo === 'escritorio'
      ? 'tablet'
      : dispositivo;

  const ov: ClienteOverride = useMemo(
    () => overrideActual || crearOverrideVacio(sitioActivo),
    [overrideActual, sitioActivo],
  );

  const paletaId = ov.paletaId || sitioActivo.tema.paletaId;
  const variante = (ov.variante || sitioActivo.tema.variante || 'editorial') as VarianteId;
  const tipografiaId = (ov.tipografiaId || sitioActivo.tema.tipografiaId || 'jakarta-dm') as TipografiaId;
  const estiloBorde = (ov.estiloBorde || sitioActivo.tema.estiloBorde || 'suave') as EstiloBordeId;
  const texturaFondo = (ov.texturaFondo || sitioActivo.tema.texturaFondo || 'atmosfera') as TexturaFondoId;
  const densidad = (ov.densidad || sitioActivo.tema.densidad || 'equilibrada') as DensidadId;
  const acentoPersonalizado = ov.acentoPersonalizado || '';

  const defaults = useMemo(() => obtenerDefaultsContenido(sitioActivo), [sitioActivo]);

  const inspeccion = useMemo(
    () => inspeccionarSitio(sitioActivo, { modo, urlBase, override: ov }),
    [sitioActivo, modo, urlBase, ov],
  );

  const erroresProd = useMemo(() => validarModoProd(sitioActivo, ov), [sitioActivo, ov]);

  function avisar(msg: string) {
    setEstadoMsg(msg);
    setTimeout(() => setEstadoMsg(''), 2600);
  }

  function actualizar(parcial: Partial<ClienteOverride>) {
    onActualizarOverride(sitioActivo.id, { ...ov, ...parcial });
  }

  function actualizarContenido(parcial: Partial<ContenidoEditable>) {
    actualizar({
      contenido: {
        ...(ov.contenido || sitioActivo.contenido || {}),
        ...parcial,
      },
    });
  }

  function actualizarSeccion(clave: keyof SeccionesConfig, valor: boolean) {
    actualizar({
      secciones: {
        ...(ov.secciones || sitioActivo.secciones || {}),
        [clave]: valor,
      },
    });
  }

  function combinarAlAzar() {
    const vars = Object.keys(ETIQUETAS_VARIANTE) as VarianteId[];
    const pals = Object.keys(PALETAS) as PaletaId[];
    const tips = Object.keys(TIPOGRAFIAS) as TipografiaId[];
    const brds = Object.keys(ESTILOS_BORDE) as EstiloBordeId[];
    const texs = Object.keys(TEXTURAS_FONDO) as TexturaFondoId[];
    const dens = Object.keys(DENSIDADES) as DensidadId[];
    actualizar({
      variante: vars[Math.floor(Math.random() * vars.length)],
      paletaId: pals[Math.floor(Math.random() * pals.length)],
      tipografiaId: tips[Math.floor(Math.random() * tips.length)],
      estiloBorde: brds[Math.floor(Math.random() * brds.length)],
      texturaFondo: texs[Math.floor(Math.random() * texs.length)],
      densidad: dens[Math.floor(Math.random() * dens.length)],
      acentoPersonalizado: '',
    });
    avisar('Estilo cambiado');
  }

  async function manejarSubidaFoto(e: ChangeEvent<HTMLInputElement>, campo: 'hero' | 'sec') {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await optimizarImagenCliente(file);
      if (campo === 'hero') actualizar({ fotoHeroDataUrl: dataUrl });
      else actualizar({ fotoSecDataUrl: dataUrl });
      avisar(`Foto ajustada (${kb} KB)`);
    } catch (err) {
      avisar(err instanceof Error ? err.message : 'No se pudo procesar la foto.');
    }
    e.target.value = '';
  }

  function obtenerHtmlPaginaActiva(): string {
    if (pagina === 'inicio') return inspeccion.html;
    return renderHtmlDesdeMotor(sitioActivo, {
      pagina,
      modo,
      paletaId,
      variante,
      override: ov,
      urlBase,
      inlineParaIframe: false,
    });
  }

  function descargarHtml() {
    descargarArchivo(
      `${sitioActivo.slug}-${pagina}.html`,
      obtenerHtmlPaginaActiva(),
      'text/html;charset=utf-8',
    );
    avisar(`HTML (${pagina}) descargado`);
  }

  function descargarConfigWebgen() {
    const payload = construirSitioExportJson(inspeccion.preparado);
    descargarArchivo(
      `${sitioActivo.slug}.webgen.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8',
    );
    avisar('Archivo .webgen.json descargado');
  }

  function descargarOverrideProd() {
    const payload = construirOverrideJson(sitioActivo, ov, paletaId, variante);
    descargarArchivo(
      `${sitioActivo.id}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8',
    );
    avisar('Configuración descargada');
  }

  async function descargarZip() {
    setExportando(true);
    try {
      const blob = await generarZipProduccionEnNavegador(sitioActivo, {
        modo,
        paletaId,
        variante,
        override: ov,
        urlBase,
      });
      descargarBlob(`${sitioActivo.slug}-${modo}.zip`, blob);
      avisar(`ZIP (${modo}) descargado`);
    } finally {
      setExportando(false);
    }
  }

  async function copiarHtml() {
    await navigator.clipboard.writeText(obtenerHtmlPaginaActiva());
    avisar(`HTML (${pagina}) copiado`);
  }

  async function copiarUrlPublica() {
    await navigator.clipboard.writeText(urlSitioPublica);
    setCopiadoUrl(true);
    avisar('Enlace copiado');
    setTimeout(() => setCopiadoUrl(false), 1800);
  }

  function guardarSlug() {
    const final = onActualizarSlug(sitioActivo.id, slugBorrador);
    setSlugBorrador(final);
    avisar(`Ruta guardada: /${final}`);
  }

  async function descargarPublicacionPages() {
    setExportando(true);
    try {
      const blob = await generarZipPublicacionPages(
        [sitioActivo],
        { [sitioActivo.id]: ov },
        urlBase,
      );
      descargarBlob(`public-${sitioActivo.slug}.zip`, blob);
      avisar(`Paquete public/${sitioActivo.slug}/ descargado`);
    } finally {
      setExportando(false);
    }
  }

  const contenidoActual = ov.contenido || sitioActivo.contenido || {};
  const seccionesActuales = ov.secciones || sitioActivo.secciones || {};

  const serviciosEditables: ServicioItem[] =
    contenidoActual.servicios && contenidoActual.servicios.length > 0
      ? contenidoActual.servicios
      : defaults.contenido.servicios;
  const pasosEditables: ServicioItem[] =
    contenidoActual.pasos && contenidoActual.pasos.length > 0
      ? contenidoActual.pasos
      : defaults.pack.pasos;
  const faqsEditables: FaqItem[] =
    contenidoActual.faqs && contenidoActual.faqs.length > 0
      ? contenidoActual.faqs
      : defaults.contenido.faqs;
  const metricasEditables: MetricaItem[] =
    contenidoActual.metricas && contenidoActual.metricas.length > 0
      ? contenidoActual.metricas
      : [
          {
            valor:
              sitioActivo.reputacion.resenas > 0
                ? `${sitioActivo.reputacion.puntuacion.toFixed(1).replace('.', ',')} / 5`
                : 'Directo',
            etiqueta:
              sitioActivo.reputacion.resenas > 0 ? 'Valoración media' : 'Sin intermediarios',
          },
          {
            valor: sitioActivo.reputacion.resenas > 0 ? `${sitioActivo.reputacion.resenas}+` : 'Cita',
            etiqueta:
              sitioActivo.reputacion.resenas > 0 ? 'Reseñas' : sitioActivo.identidad.categoria,
          },
          {
            valor: sitioActivo.ubicacion.municipio || 'España',
            etiqueta: sitioActivo.ubicacion.provincia || 'Atención local',
          },
        ];
  const testimoniosSonEjemplo =
    !contenidoActual.testimonios || contenidoActual.testimonios.length === 0;
  const testimoniosEditables: TestimonioItem[] = !testimoniosSonEjemplo
    ? (contenidoActual.testimonios as TestimonioItem[])
    : [
        {
          autor: 'Ana Martín',
          rol: 'Clienta',
          texto: 'Me dieron precio antes de empezar, cumplieron la hora y el trabajo quedó muy bien.',
        },
        {
          autor: 'Javier Ruiz',
          rol: 'Cliente',
          texto: 'Se agradece hablar directamente con quien hace el trabajo y no perder tiempo.',
        },
        {
          autor: 'Marta Gómez',
          rol: 'Clienta',
          texto: 'Buen trato y respuesta rápida por WhatsApp cuando tuve que cambiar la cita.',
        },
      ];
  const tarifasEditables: TarifaItem[] =
    contenidoActual.tarifas && contenidoActual.tarifas.length > 0
      ? contenidoActual.tarifas
      : defaults.pack.tarifas || [];
  const galeriaEditable: GaleriaItem[] =
    contenidoActual.galeria && contenidoActual.galeria.length > 0
      ? contenidoActual.galeria
      : [
          {
            archivo: ov.heroFile || sitioActivo.assets.heroFile || 'reformas.jpg',
            pie: sitioActivo.identidad.categoria,
          },
          {
            archivo: ov.secundariaFile || sitioActivo.assets.secundariaFile || 'recepcion.jpg',
            pie: 'Zona de atención y trabajo',
          },
        ];

  const pesoKb = (b: number) => `${(b / 1024).toFixed(1)} KB`;

  const tabs: Array<{ id: TabEstudio; label: string }> = [
    { id: 'diseno', label: 'Diseño' },
    { id: 'contenido', label: 'Textos' },
    { id: 'secciones', label: 'Bloques' },
    { id: 'seo', label: 'SEO' },
    { id: 'inspector', label: 'Auditoría' },
  ];

  return (
    <div className="xl:h-[calc(100dvh-52px)] flex flex-col min-w-0">
      {/* Barra compacta de herramientas del Estudio */}
      <div className="bg-[#FFFFFF] dark:bg-[#141518] border-b border-[#E4E4E7] dark:border-[#26282D] px-3 sm:px-4 py-2 xl:h-[48px] xl:py-0 flex flex-col xl:flex-row xl:items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <select
            value={sitioActivo.id}
            onChange={(e) => {
              const nextId = e.target.value;
              const nextSitio = sitios.find((s) => s.id === nextId);
              if (nextSitio) setSlugBorrador(nextSitio.slug);
              onSeleccionarSitio(nextId);
            }}
            aria-label="Cambiar sitio"
            className="studio-input h-[32px] w-full sm:w-auto sm:max-w-[230px] px-2.5 text-[12px] font-medium"
          >
            {sitios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.identidad.nombre} ({s.ubicacion.municipio})
              </option>
            ))}
          </select>

          <select
            value={pagina}
            onChange={(e) => setPagina(e.target.value as PaginaPreview)}
            aria-label="Página"
            className="studio-input h-[32px] flex-1 sm:flex-none sm:w-auto min-w-[104px] px-2 text-[12px]"
          >
            {PAGINAS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center p-0.5 rounded-md bg-[#F4F4F5] dark:bg-[#1C1E22] border border-[#E4E4E7] dark:border-[#26282D] h-[32px] shrink-0">
            <button
              type="button"
              onClick={() => setModo('demo')}
              className={`px-2.5 h-[26px] rounded text-[11px] font-medium transition-colors cursor-pointer ${
                modo === 'demo'
                  ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] shadow-2xs font-semibold'
                  : 'text-[#52525B] dark:text-[#A1A1AA]'
              }`}
            >
              Borrador
            </button>
            <button
              type="button"
              onClick={() => setModo('prod')}
              className={`px-2.5 h-[26px] rounded text-[11px] font-medium transition-colors cursor-pointer ${
                modo === 'prod'
                  ? 'bg-[#FFFFFF] dark:bg-[#141518] text-emerald-700 dark:text-emerald-400 shadow-2xs font-semibold'
                  : 'text-[#52525B] dark:text-[#A1A1AA]'
              }`}
            >
              Producción
            </button>
          </div>

          {!esMovil && (
            <div className="inline-flex items-center p-0.5 rounded-md bg-[#F4F4F5] dark:bg-[#1C1E22] border border-[#E4E4E7] dark:border-[#26282D] h-[32px] shrink-0">
              {esEscritorio && (
                <button
                  type="button"
                  onClick={() => setDispositivo('escritorio')}
                  aria-label="Vista escritorio"
                  title="Escritorio"
                  className={`w-[26px] h-[26px] inline-flex items-center justify-center rounded cursor-pointer ${
                    dispositivoEfectivo === 'escritorio'
                      ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] shadow-2xs'
                      : 'text-[#71717A] dark:text-[#848894]'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setDispositivo('tablet')}
                aria-label="Vista tablet"
                title="Tablet (768px)"
                className={`w-[26px] h-[26px] inline-flex items-center justify-center rounded cursor-pointer ${
                  dispositivoEfectivo === 'tablet'
                    ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] shadow-2xs'
                    : 'text-[#71717A] dark:text-[#848894]'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDispositivo('movil')}
                aria-label="Vista móvil"
                title="Móvil (390px)"
                className={`w-[26px] h-[26px] inline-flex items-center justify-center rounded cursor-pointer ${
                  dispositivoEfectivo === 'movil'
                    ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] shadow-2xs'
                    : 'text-[#71717A] dark:text-[#848894]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {estadoMsg && (
            <span className="text-[12px] font-medium text-emerald-700 dark:text-emerald-400 mr-1.5">
              {estadoMsg}
            </span>
          )}

          {confirmarReset ? (
            <div className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-2 h-[32px] text-[12px]">
              <span className="text-amber-900 dark:text-amber-200 font-medium">¿Deshacer?</span>
              <button
                type="button"
                onClick={() => {
                  onRestablecerOverride(sitioActivo.id);
                  setConfirmarReset(false);
                  avisar('Cambios deshechos');
                }}
                className="px-2 h-[22px] rounded bg-amber-700 text-white font-medium cursor-pointer"
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setConfirmarReset(false)}
                className="px-2 h-[22px] rounded bg-white dark:bg-[#141518] border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 cursor-pointer"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmarReset(true)}
              title="Deshacer cambios"
              className="inline-flex items-center gap-1.5 px-2.5 h-[32px] rounded-md studio-btn-secondary text-[12px] font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Restablecer</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onAbrirWebSola(sitioActivo.slug, pagina)}
            className="inline-flex items-center gap-1.5 px-2.5 h-[32px] rounded-md studio-btn-secondary text-[12px] font-medium cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>Abrir</span>
          </button>

          <button
            type="button"
            onClick={descargarHtml}
            className="inline-flex items-center gap-1.5 px-2.5 h-[32px] rounded-md studio-btn-secondary text-[12px] font-medium cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 shrink-0" />
            <span>HTML</span>
          </button>

          <button
            type="button"
            disabled={exportando}
            onClick={descargarZip}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 h-[32px] rounded-md studio-btn-secondary text-[12px] font-medium cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{exportando ? 'Generando…' : '.zip'}</span>
          </button>

          <button
            type="button"
            onClick={() => setPublicarAbierto(true)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 h-[32px] rounded-md studio-btn-primary text-[12px] font-semibold cursor-pointer whitespace-nowrap"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Acabé</span>
          </button>
        </div>
      </div>

      {/* Conmutador móvil/tablet */}
      <div className="xl:hidden px-3 py-2 bg-[#FAFAFA] dark:bg-[#0D0E10] border-b border-[#E4E4E7] dark:border-[#26282D]">
        <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-[#F4F4F5] dark:bg-[#1C1E22] border border-[#E4E4E7] dark:border-[#26282D]">
          <button
            type="button"
            onClick={() => {
              setPanelMovil('editor');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`h-[34px] text-[12px] font-medium rounded transition-colors ${
              panelMovil === 'editor'
                ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] shadow-2xs font-semibold'
                : 'text-[#52525B] dark:text-[#A1A1AA]'
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => {
              setPanelMovil('preview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`h-[34px] text-[12px] font-medium rounded transition-colors ${
              panelMovil === 'preview'
                ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] shadow-2xs font-semibold'
                : 'text-[#52525B] dark:text-[#A1A1AA]'
            }`}
          >
            Vista previa
          </button>
        </div>
      </div>

      {/* Área de trabajo: Lienzo a la izquierda (~70%), Inspector a la derecha (344px) */}
      <div className="flex-1 min-h-0 flex flex-col xl:flex-row">
        {/* Lienzo central */}
        <div
          className={`flex-1 min-w-0 studio-drafting-grid p-3 sm:p-4 xl:p-5 overflow-y-auto ${
            panelMovil === 'editor' ? 'hidden xl:block' : 'block'
          }`}
        >
          <DemoPreview
            cliente={sitioActivo}
            pagina={pagina}
            paletaId={paletaId}
            variante={variante}
            modo={modo}
            dispositivo={dispositivoEfectivo}
            urlBase={urlBase}
            override={ov}
            modoSimpleMovil={esMovil}
            mostrarDockMovil={esMovil}
            onCambiarPagina={setPagina}
            onCambiarVariante={(v) => actualizar({ variante: v })}
            onCambiarPaleta={(p) => actualizar({ paletaId: p, acentoPersonalizado: '' })}
            altoClassName="h-[calc(100dvh-16rem)] min-h-[380px] max-h-[820px] xl:h-[calc(100dvh-176px)]"
          />
        </div>

        {/* Inspector lateral derecho */}
        <aside
          aria-label="Inspector del sitio"
          className={`xl:w-[344px] xl:shrink-0 xl:border-l border-[#E4E4E7] dark:border-[#26282D] bg-[#FFFFFF] dark:bg-[#141518] flex flex-col min-h-0 min-w-0 ${
            panelMovil === 'preview' ? 'hidden xl:flex' : 'flex'
          }`}
        >
          <div className="flex overflow-x-auto no-scrollbar border-b border-[#E4E4E7] dark:border-[#26282D] shrink-0">
            {tabs.map((t) => {
              const activo = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex-1 min-w-fit whitespace-nowrap h-[38px] px-2.5 text-[12px] border-b-2 transition-colors cursor-pointer ${
                    activo
                      ? 'border-[#111315] dark:border-[#F4F5F7] text-[#111315] dark:text-[#F4F5F7] font-semibold'
                      : 'border-transparent text-[#71717A] dark:text-[#848894] hover:text-[#111315] dark:hover:text-[#F4F5F7] font-medium'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto min-h-0">
            {/* TAB: DISEÑO */}
            {tab === 'diseno' && (
              <>
                <GrupoInspector titulo="Diseño y estructura" abiertoPorDefecto>
                  <div className="flex items-center justify-end -mt-1 mb-1">
                    <button
                      type="button"
                      onClick={combinarAlAzar}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
                    >
                      <Shuffle className="w-3 h-3" />
                      Probar otra combinación
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(Object.entries(ETIQUETAS_VARIANTE) as Array<[VarianteId, string]>).map(
                      ([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => actualizar({ variante: id })}
                          className={`px-2.5 h-[36px] rounded-md border text-[12px] font-medium text-left transition-colors cursor-pointer ${
                            variante === id
                              ? 'border-[#111315] dark:border-[#F4F5F7] bg-[#111315] dark:bg-[#F4F5F7] text-[#FFFFFF] dark:text-[#111315]'
                              : 'border-[#E4E4E7] dark:border-[#26282D] bg-[#FAFAFA] dark:bg-[#1C1E22] hover:border-[#D4D4D8] dark:hover:border-[#34373E] text-[#111315] dark:text-[#F4F5F7]'
                          }`}
                        >
                          {label}
                        </button>
                      ),
                    )}
                  </div>
                </GrupoInspector>

                <GrupoInspector titulo="Paleta de color" meta="10 AA" abiertoPorDefecto>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.values(PALETAS).map((p) => {
                      const activo = paletaId === p.id && !acentoPersonalizado;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => actualizar({ paletaId: p.id, acentoPersonalizado: '' })}
                          className={`flex items-center gap-2 px-2 h-[34px] rounded-md border text-[11px] text-left transition-colors cursor-pointer ${
                            activo
                              ? 'border-[#111315] dark:border-[#F4F5F7] bg-[#F4F4F5] dark:bg-[#1C1E22] text-[#111315] dark:text-[#F4F5F7] font-semibold'
                              : 'border-[#E4E4E7] dark:border-[#26282D] hover:bg-[#FAFAFA] dark:hover:bg-[#1C1E22]/60 text-[#52525B] dark:text-[#A1A1AA]'
                          }`}
                        >
                          <span className="flex shrink-0 border border-black/15 dark:border-white/20 rounded-xs overflow-hidden">
                            <span className="w-2.5 h-3.5" style={{ backgroundColor: p.fondo }} />
                            <span className="w-2.5 h-3.5" style={{ backgroundColor: p.acento }} />
                          </span>
                          <span className="truncate flex-1">{p.nombre}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        Color de acento propio
                      </span>
                      {acentoPersonalizado && (
                        <button
                          type="button"
                          onClick={() => actualizar({ acentoPersonalizado: '' })}
                          className="text-[11px] text-[#71717A] hover:text-[#111315] dark:hover:text-[#F4F5F7] underline cursor-pointer"
                        >
                          Quitar
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={
                          esHexValido(acentoPersonalizado)
                            ? acentoPersonalizado
                            : inspeccion.paleta.acento
                        }
                        onChange={(e) =>
                          actualizar({ acentoPersonalizado: e.target.value.toUpperCase() })
                        }
                        className="w-9 h-[34px] rounded border border-[#E4E4E7] dark:border-[#26282D] cursor-pointer bg-[#FFFFFF] dark:bg-[#1C1E22] p-0.5 shrink-0"
                      />
                      <input
                        type="text"
                        value={acentoPersonalizado}
                        onChange={(e) => actualizar({ acentoPersonalizado: e.target.value })}
                        placeholder="#1D4ED8"
                        className="studio-input h-[34px] px-2.5 font-mono text-[12px]"
                      />
                    </div>
                    {!inspeccion.cumpleTodoAA && (
                      <div className="flex items-start gap-2 text-[11px] text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-md p-2">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          Algún contraste baja de 4.5:1. El color del texto sobre el botón se ajusta solo.
                        </span>
                      </div>
                    )}
                  </div>
                </GrupoInspector>

                <GrupoInspector titulo="Tipografía" abiertoPorDefecto>
                  <div className="space-y-1.5">
                    {Object.values(TIPOGRAFIAS).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => actualizar({ tipografiaId: t.id })}
                        className={`w-full px-3 py-2 rounded-md border text-left transition-colors cursor-pointer ${
                          tipografiaId === t.id
                            ? 'border-[#111315] dark:border-[#F4F5F7] bg-[#F4F4F5] dark:bg-[#1C1E22] text-[#111315] dark:text-[#F4F5F7]'
                            : 'border-[#E4E4E7] dark:border-[#26282D] hover:bg-[#FAFAFA] dark:hover:bg-[#1C1E22]/60 text-[#52525B] dark:text-[#A1A1AA]'
                        }`}
                      >
                        <div className="text-[12px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                          {t.nombre}
                        </div>
                        <div className="text-[11px] text-[#71717A] dark:text-[#848894]">
                          {t.descripcion}
                        </div>
                      </button>
                    ))}
                  </div>
                </GrupoInspector>

                <GrupoInspector titulo="Bordes, fondo y espaciado">
                  <div>
                    <span className="text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] block mb-1.5">
                      Bordes
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {Object.values(ESTILOS_BORDE).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => actualizar({ estiloBorde: b.id })}
                          className={`h-[32px] rounded-md border text-[12px] font-medium cursor-pointer ${
                            estiloBorde === b.id
                              ? 'border-[#111315] dark:border-[#F4F5F7] bg-[#111315] dark:bg-[#F4F5F7] text-[#FFFFFF] dark:text-[#111315]'
                              : 'border-[#E4E4E7] dark:border-[#26282D] text-[#52525B] dark:text-[#A1A1AA]'
                          }`}
                        >
                          {b.nombre}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] block mb-1.5">
                      Textura de fondo
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {Object.values(TEXTURAS_FONDO).map((tx) => (
                        <button
                          key={tx.id}
                          type="button"
                          onClick={() => actualizar({ texturaFondo: tx.id })}
                          className={`h-[32px] rounded-md border text-[11px] font-medium cursor-pointer ${
                            texturaFondo === tx.id
                              ? 'border-[#111315] dark:border-[#F4F5F7] bg-[#111315] dark:bg-[#F4F5F7] text-[#FFFFFF] dark:text-[#111315]'
                              : 'border-[#E4E4E7] dark:border-[#26282D] text-[#52525B] dark:text-[#A1A1AA]'
                          }`}
                        >
                          {tx.nombre}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] block mb-1.5">
                      Espaciado
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {Object.values(DENSIDADES).map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => actualizar({ densidad: d.id })}
                          className={`h-[32px] rounded-md border text-[12px] font-medium cursor-pointer ${
                            densidad === d.id
                              ? 'border-[#111315] dark:border-[#F4F5F7] bg-[#111315] dark:bg-[#F4F5F7] text-[#FFFFFF] dark:text-[#111315]'
                              : 'border-[#E4E4E7] dark:border-[#26282D] text-[#52525B] dark:text-[#A1A1AA]'
                          }`}
                        >
                          {d.nombre}
                        </button>
                      ))}
                    </div>
                  </div>
                </GrupoInspector>
              </>
            )}

            {/* TAB: CONTENIDO */}
            {tab === 'contenido' && (
              <>
                <GrupoInspector titulo="Datos de contacto" abiertoPorDefecto>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="col-span-2 block">
                      <span className="text-[11px] text-[#71717A] dark:text-[#848894]">Nombre</span>
                      <input
                        value={ov.nombre ?? sitioActivo.identidad.nombre}
                        onChange={(e) => actualizar({ nombre: e.target.value })}
                        className="studio-input mt-0.5 h-[32px] px-2.5 text-[12px]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-[#71717A] dark:text-[#848894]">Actividad</span>
                      <input
                        value={ov.categoria ?? sitioActivo.identidad.categoria}
                        onChange={(e) => actualizar({ categoria: e.target.value })}
                        className="studio-input mt-0.5 h-[32px] px-2.5 text-[12px]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-[#71717A] dark:text-[#848894]">Ciudad</span>
                      <input
                        value={ov.municipio ?? sitioActivo.ubicacion.municipio}
                        onChange={(e) => actualizar({ municipio: e.target.value })}
                        className="studio-input mt-0.5 h-[32px] px-2.5 text-[12px]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-[#71717A] dark:text-[#848894]">Teléfono / WA</span>
                      <input
                        value={ov.telefono ?? sitioActivo.contacto.telefono}
                        onChange={(e) => actualizar({ telefono: e.target.value })}
                        className="studio-input mt-0.5 h-[32px] px-2.5 text-[12px]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-[#71717A] dark:text-[#848894]">Email</span>
                      <input
                        value={ov.email}
                        onChange={(e) => actualizar({ email: e.target.value })}
                        className="studio-input mt-0.5 h-[32px] px-2.5 text-[12px]"
                      />
                    </label>
                    <label className="col-span-2 block">
                      <span className="text-[11px] text-[#71717A] dark:text-[#848894]">
                        Horario (una línea por tramo)
                      </span>
                      <textarea
                        rows={2}
                        value={ov.horario}
                        onChange={(e) => actualizar({ horario: e.target.value })}
                        placeholder="Lun–Vie 09:00–19:00"
                        className="studio-input mt-0.5 px-2.5 py-1.5 text-[12px]"
                      />
                    </label>
                  </div>
                </GrupoInspector>

                <GrupoInspector titulo="Portada" abiertoPorDefecto>
                  <input
                    value={contenidoActual.heroEtiqueta || ''}
                    onChange={(e) => actualizarContenido({ heroEtiqueta: e.target.value })}
                    placeholder="Línea superior (opcional)"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                  <input
                    value={contenidoActual.heroTitulo || ''}
                    onChange={(e) => actualizarContenido({ heroTitulo: e.target.value })}
                    placeholder="Titular principal"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                  <textarea
                    rows={2}
                    value={contenidoActual.heroSubtitulo || ''}
                    onChange={(e) => actualizarContenido({ heroSubtitulo: e.target.value })}
                    placeholder="Subtítulo o frase de apertura"
                    className="studio-input px-2.5 py-1.5 text-[12px]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={contenidoActual.ctaPrincipal || ''}
                      onChange={(e) => actualizarContenido({ ctaPrincipal: e.target.value })}
                      placeholder="Botón principal"
                      className="studio-input h-[32px] px-2.5 text-[12px]"
                    />
                    <input
                      value={contenidoActual.ctaSecundario || ''}
                      onChange={(e) => actualizarContenido({ ctaSecundario: e.target.value })}
                      placeholder="Botón secundario"
                      className="studio-input h-[32px] px-2.5 text-[12px]"
                    />
                  </div>
                </GrupoInspector>

                <GrupoInspector titulo="Datos clave" meta={String(metricasEditables.length)}>
                  <div className="space-y-2">
                    {metricasEditables.map((m, i) => (
                      <div key={i} className="grid grid-cols-2 gap-1.5">
                        <input
                          value={m.valor}
                          placeholder="Dato"
                          onChange={(e) => {
                            const copia = [...metricasEditables];
                            copia[i] = { ...copia[i], valor: e.target.value };
                            actualizarContenido({ metricas: copia });
                          }}
                          className="studio-input h-[32px] px-2.5 text-[12px] font-medium"
                        />
                        <input
                          value={m.etiqueta}
                          placeholder="Etiqueta"
                          onChange={(e) => {
                            const copia = [...metricasEditables];
                            copia[i] = { ...copia[i], etiqueta: e.target.value };
                            actualizarContenido({ metricas: copia });
                          }}
                          className="studio-input h-[32px] px-2.5 text-[12px]"
                        />
                      </div>
                    ))}
                  </div>
                </GrupoInspector>

                <GrupoInspector titulo="Servicios" meta={String(serviciosEditables.length)}>
                  <input
                    value={contenidoActual.serviciosTitulo || ''}
                    onChange={(e) => actualizarContenido({ serviciosTitulo: e.target.value })}
                    placeholder="Título de sección"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                  <div className="space-y-2">
                    {serviciosEditables.map((serv, i) => (
                      <div
                        key={i}
                        className="border border-[#E4E4E7] dark:border-[#26282D] rounded-md p-2 space-y-1.5 bg-[#FAFAFA] dark:bg-[#1C1E22]/60"
                      >
                        <div className="flex items-center gap-1">
                          <input
                            value={serv.titulo}
                            onChange={(e) => {
                              const copia = [...serviciosEditables];
                              copia[i] = { ...copia[i], titulo: e.target.value };
                              actualizarContenido({ servicios: copia });
                            }}
                            className="studio-input flex-1 h-[30px] px-2 text-[12px] font-medium"
                          />
                          <button
                            type="button"
                            aria-label={`Borrar ${serv.titulo}`}
                            onClick={() =>
                              actualizarContenido({
                                servicios: serviciosEditables.filter((_, idx) => idx !== i),
                              })
                            }
                            className="w-[30px] h-[30px] flex items-center justify-center rounded text-[#71717A] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={serv.desc}
                          onChange={(e) => {
                            const copia = [...serviciosEditables];
                            copia[i] = { ...copia[i], desc: e.target.value };
                            actualizarContenido({ servicios: copia });
                          }}
                          className="studio-input px-2 py-1 text-[11px]"
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      actualizarContenido({
                        servicios: [
                          ...serviciosEditables,
                          { titulo: 'Nuevo servicio', desc: 'Explica qué incluye.' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir servicio
                  </button>
                </GrupoInspector>

                <GrupoInspector titulo="Cómo trabajamos" meta={String(pasosEditables.length)}>
                  <input
                    value={contenidoActual.procesoTitulo || ''}
                    onChange={(e) => actualizarContenido({ procesoTitulo: e.target.value })}
                    placeholder="Título de sección"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                  {pasosEditables.map((paso, i) => (
                    <div
                      key={i}
                      className="border border-[#E4E4E7] dark:border-[#26282D] rounded-md p-2 space-y-1.5 bg-[#FAFAFA] dark:bg-[#1C1E22]/60"
                    >
                      <div className="flex items-center gap-1">
                        <input
                          value={paso.titulo}
                          onChange={(e) => {
                            const copia = [...pasosEditables];
                            copia[i] = { ...copia[i], titulo: e.target.value };
                            actualizarContenido({ pasos: copia });
                          }}
                          className="studio-input flex-1 h-[30px] px-2 text-[12px] font-medium"
                        />
                        <button
                          type="button"
                          aria-label={`Borrar ${paso.titulo}`}
                          onClick={() =>
                            actualizarContenido({
                              pasos: pasosEditables.filter((_, idx) => idx !== i),
                            })
                          }
                          className="w-[30px] h-[30px] flex items-center justify-center rounded text-[#71717A] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        value={paso.desc}
                        onChange={(e) => {
                          const copia = [...pasosEditables];
                          copia[i] = { ...copia[i], desc: e.target.value };
                          actualizarContenido({ pasos: copia });
                        }}
                        className="studio-input h-[30px] px-2 text-[11px]"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      actualizarContenido({
                        pasos: [
                          ...pasosEditables,
                          {
                            titulo: `0${pasosEditables.length + 1}. Nuevo paso`,
                            desc: 'Explica este paso.',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir paso
                  </button>
                </GrupoInspector>

                <GrupoInspector titulo="Tarifas" meta={String(tarifasEditables.length)}>
                  {seccionesActuales.mostrarTarifas !== true && (
                    <p className="text-[11px] text-[#71717A] dark:text-[#848894]">
                      Activa este bloque en la pestaña Bloques para verlo en la web.
                    </p>
                  )}
                  <input
                    value={contenidoActual.tarifasTitulo || ''}
                    onChange={(e) => actualizarContenido({ tarifasTitulo: e.target.value })}
                    placeholder="Título (ej. Precios orientativos)"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                  {tarifasEditables.map((plan, i) => (
                    <div
                      key={i}
                      className="border border-[#E4E4E7] dark:border-[#26282D] rounded-md p-2 space-y-1.5 bg-[#FAFAFA] dark:bg-[#1C1E22]/60"
                    >
                      <div className="flex items-center gap-1">
                        <input
                          value={plan.titulo}
                          placeholder="Opción"
                          onChange={(e) => {
                            const copia = [...tarifasEditables];
                            copia[i] = { ...copia[i], titulo: e.target.value };
                            actualizarContenido({ tarifas: copia });
                          }}
                          className="studio-input flex-1 min-w-0 h-[30px] px-2 text-[12px] font-medium"
                        />
                        <input
                          value={plan.precio}
                          placeholder="Precio"
                          onChange={(e) => {
                            const copia = [...tarifasEditables];
                            copia[i] = { ...copia[i], precio: e.target.value };
                            actualizarContenido({ tarifas: copia });
                          }}
                          className="studio-input w-24 h-[30px] px-2 text-[12px] font-semibold"
                        />
                        <button
                          type="button"
                          aria-label={`Borrar ${plan.titulo}`}
                          onClick={() =>
                            actualizarContenido({
                              tarifas: tarifasEditables.filter((_, idx) => idx !== i),
                            })
                          }
                          className="w-[30px] h-[30px] flex items-center justify-center rounded text-[#71717A] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          value={plan.periodo || ''}
                          placeholder="Periodo o detalle"
                          onChange={(e) => {
                            const copia = [...tarifasEditables];
                            copia[i] = { ...copia[i], periodo: e.target.value };
                            actualizarContenido({ tarifas: copia });
                          }}
                          className="studio-input flex-1 h-[28px] px-2 text-[11px]"
                        />
                        <label className="inline-flex items-center gap-1 text-[11px] text-[#52525B] dark:text-[#A1A1AA] cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            checked={plan.destacado === true}
                            onChange={(e) => {
                              const copia = [...tarifasEditables];
                              copia[i] = { ...copia[i], destacado: e.target.checked };
                              actualizarContenido({ tarifas: copia });
                            }}
                            className="accent-[#111315] dark:accent-[#F4F5F7]"
                          />
                          Destacar
                        </label>
                      </div>
                      <input
                        value={plan.desc}
                        placeholder="Descripción breve"
                        onChange={(e) => {
                          const copia = [...tarifasEditables];
                          copia[i] = { ...copia[i], desc: e.target.value };
                          actualizarContenido({ tarifas: copia });
                        }}
                        className="studio-input h-[28px] px-2 text-[11px]"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      actualizarContenido({
                        tarifas: [
                          ...tarifasEditables,
                          {
                            titulo: 'Nueva opción',
                            precio: 'Desde 49 €',
                            periodo: 'por servicio',
                            desc: 'Qué incluye esta opción.',
                            features: ['Detalle incluido'],
                            destacado: false,
                          },
                        ],
                      });
                      if (seccionesActuales.mostrarTarifas !== true) {
                        actualizarSeccion('mostrarTarifas', true);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir tarifa
                  </button>
                </GrupoInspector>

                <GrupoInspector titulo="Opiniones" meta={String(testimoniosEditables.length)}>
                  {testimoniosSonEjemplo && (
                    <p className="text-[11px] text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-md p-2">
                      Textos de ejemplo. Sustitúyelos por reseñas reales del cliente antes de publicar.
                    </p>
                  )}
                  {seccionesActuales.mostrarTestimonios !== true && (
                    <p className="text-[11px] text-[#71717A] dark:text-[#848894]">
                      Activa este bloque en la pestaña Bloques para mostrarlo en la web.
                    </p>
                  )}
                  {testimoniosEditables.map((t, i) => (
                    <div
                      key={i}
                      className="border border-[#E4E4E7] dark:border-[#26282D] rounded-md p-2 space-y-1.5 bg-[#FAFAFA] dark:bg-[#1C1E22]/60"
                    >
                      <div className="flex items-center gap-1">
                        <input
                          value={t.autor}
                          placeholder="Nombre"
                          onChange={(e) => {
                            const copia = [...testimoniosEditables];
                            copia[i] = { ...copia[i], autor: e.target.value };
                            actualizarContenido({ testimonios: copia });
                          }}
                          className="studio-input flex-1 min-w-0 h-[30px] px-2 text-[12px] font-medium"
                        />
                        <input
                          value={t.rol}
                          placeholder="Contexto"
                          onChange={(e) => {
                            const copia = [...testimoniosEditables];
                            copia[i] = { ...copia[i], rol: e.target.value };
                            actualizarContenido({ testimonios: copia });
                          }}
                          className="studio-input w-24 h-[30px] px-2 text-[11px]"
                        />
                        <button
                          type="button"
                          aria-label={`Borrar opinión de ${t.autor}`}
                          onClick={() =>
                            actualizarContenido({
                              testimonios: testimoniosEditables.filter((_, idx) => idx !== i),
                            })
                          }
                          className="w-[30px] h-[30px] flex items-center justify-center rounded text-[#71717A] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={t.texto}
                        onChange={(e) => {
                          const copia = [...testimoniosEditables];
                          copia[i] = { ...copia[i], texto: e.target.value };
                          actualizarContenido({ testimonios: copia });
                        }}
                        className="studio-input px-2 py-1 text-[11px]"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      actualizarContenido({
                        testimonios: [
                          ...testimoniosEditables,
                          {
                            autor: 'Nombre cliente',
                            rol: 'Cliente',
                            texto: 'Escribe aquí una opinión real.',
                          },
                        ],
                      });
                      if (seccionesActuales.mostrarTestimonios !== true) {
                        actualizarSeccion('mostrarTestimonios', true);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir opinión
                  </button>
                </GrupoInspector>

                <GrupoInspector titulo="Preguntas frecuentes" meta={String(faqsEditables.length)}>
                  {faqsEditables.map((faq, i) => (
                    <div
                      key={i}
                      className="border border-[#E4E4E7] dark:border-[#26282D] rounded-md p-2 space-y-1.5 bg-[#FAFAFA] dark:bg-[#1C1E22]/60"
                    >
                      <div className="flex items-center gap-1">
                        <input
                          value={faq.q}
                          onChange={(e) => {
                            const copia = [...faqsEditables];
                            copia[i] = { ...copia[i], q: e.target.value };
                            actualizarContenido({ faqs: copia });
                          }}
                          className="studio-input flex-1 h-[30px] px-2 text-[12px] font-medium"
                        />
                        <button
                          type="button"
                          aria-label={`Borrar pregunta ${faq.q}`}
                          onClick={() =>
                            actualizarContenido({
                              faqs: faqsEditables.filter((_, idx) => idx !== i),
                            })
                          }
                          className="w-[30px] h-[30px] flex items-center justify-center rounded text-[#71717A] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.a}
                        onChange={(e) => {
                          const copia = [...faqsEditables];
                          copia[i] = { ...copia[i], a: e.target.value };
                          actualizarContenido({ faqs: copia });
                        }}
                        className="studio-input px-2 py-1 text-[11px]"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      actualizarContenido({
                        faqs: [...faqsEditables, { q: 'Nueva pregunta', a: 'Respuesta directa.' }],
                      })
                    }
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir pregunta
                  </button>
                </GrupoInspector>

                <GrupoInspector titulo="Cierre y pie de página">
                  <input
                    value={contenidoActual.ctaFinalTitulo || ''}
                    onChange={(e) => actualizarContenido({ ctaFinalTitulo: e.target.value })}
                    placeholder="Titular final"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                  <textarea
                    rows={2}
                    value={contenidoActual.ctaFinalSubtitulo || ''}
                    onChange={(e) => actualizarContenido({ ctaFinalSubtitulo: e.target.value })}
                    placeholder="Texto de apoyo"
                    className="studio-input px-2.5 py-1.5 text-[12px]"
                  />
                  <input
                    value={contenidoActual.ctaFinalBoton || ''}
                    onChange={(e) => actualizarContenido({ ctaFinalBoton: e.target.value })}
                    placeholder="Texto del botón"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                  <input
                    value={contenidoActual.pieLema || ''}
                    onChange={(e) => actualizarContenido({ pieLema: e.target.value })}
                    placeholder="Línea corta del pie de página"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                </GrupoInspector>
              </>
            )}

            {/* TAB: BLOQUES E IMÁGENES */}
            {tab === 'secciones' && (
              <>
                <GrupoInspector titulo="Secciones visibles" abiertoPorDefecto>
                  <div className="space-y-1.5">
                    {(
                      [
                        ['mostrarFranja', 'Franja de datos'],
                        ['mostrarSobre', 'Presentación'],
                        ['mostrarServicios', 'Servicios'],
                        ['mostrarTarifas', 'Tarifas'],
                        ['mostrarGaleria', 'Galería de fotos'],
                        ['mostrarProceso', 'Cómo trabajamos'],
                        ['mostrarTestimonios', 'Opiniones'],
                        ['mostrarFaq', 'Preguntas frecuentes'],
                        ['mostrarCtaFinal', 'Bloque final de contacto'],
                        ['mostrarContacto', 'Ficha de contacto'],
                        ['mostrarFlotante', 'Botón flotante'],
                      ] as Array<[keyof SeccionesConfig, string]>
                    ).map(([clave, label]) => (
                      <label
                        key={clave}
                        className="flex items-center justify-between gap-3 h-[34px] px-2.5 rounded-md border border-[#E4E4E7] dark:border-[#26282D] text-[12px] text-[#111315] dark:text-[#F4F5F7] cursor-pointer hover:bg-[#FAFAFA] dark:hover:bg-[#1C1E22]/60"
                      >
                        <span>{label}</span>
                        <input
                          type="checkbox"
                          checked={
                            clave === 'mostrarTestimonios' ||
                            clave === 'mostrarTarifas' ||
                            clave === 'mostrarGaleria'
                              ? seccionesActuales[clave] === true
                              : seccionesActuales[clave] !== false
                          }
                          onChange={(e) => actualizarSeccion(clave, e.target.checked)}
                          className="w-4 h-4 rounded accent-[#111315] dark:accent-[#F4F5F7] shrink-0"
                        />
                      </label>
                    ))}
                  </div>
                </GrupoInspector>

                <GrupoInspector titulo="Fotografías principales" abiertoPorDefecto>
                  <div className="space-y-2">
                    <span className="text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] block">
                      Foto de portada
                    </span>
                    <select
                      value={ov.heroFile || sitioActivo.assets.heroFile || 'mecanica.jpg'}
                      onChange={(e) =>
                        actualizar({ heroFile: e.target.value, fotoHeroDataUrl: undefined })
                      }
                      className="studio-input h-[34px] px-2.5 text-[12px]"
                    >
                      {Object.keys(IMAGEN_MAP).map((file) => (
                        <option key={file} value={file}>
                          {ETIQUETAS_IMAGEN[file] || file}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center justify-center gap-2 h-[34px] rounded-md border border-dashed border-[#D4D4D8] dark:border-[#34373E] hover:border-[#111315] dark:hover:border-[#F4F5F7] text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Subir foto propia
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => manejarSubidaFoto(e, 'hero')}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#E4E4E7] dark:border-[#26282D]">
                    <span className="text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] block">
                      Foto secundaria
                    </span>
                    <select
                      value={ov.secundariaFile || sitioActivo.assets.secundariaFile || 'recepcion.jpg'}
                      onChange={(e) =>
                        actualizar({ secundariaFile: e.target.value, fotoSecDataUrl: undefined })
                      }
                      className="studio-input h-[34px] px-2.5 text-[12px]"
                    >
                      {Object.keys(IMAGEN_MAP).map((file) => (
                        <option key={file} value={file}>
                          {ETIQUETAS_IMAGEN[file] || file}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center justify-center gap-2 h-[34px] rounded-md border border-dashed border-[#D4D4D8] dark:border-[#34373E] hover:border-[#111315] dark:hover:border-[#F4F5F7] text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Subir foto secundaria
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => manejarSubidaFoto(e, 'sec')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </GrupoInspector>

                {seccionesActuales.mostrarGaleria === true && (
                  <GrupoInspector titulo="Fotos de galería" meta={String(galeriaEditable.length)} abiertoPorDefecto>
                    {galeriaEditable.map((item, i) => (
                      <div
                        key={i}
                        className="border border-[#E4E4E7] dark:border-[#26282D] rounded-md p-2 space-y-1.5 bg-[#FAFAFA] dark:bg-[#1C1E22]/60"
                      >
                        <div className="flex items-center gap-1">
                          <select
                            value={
                              item.archivo || ov.heroFile || sitioActivo.assets.heroFile || 'reformas.jpg'
                            }
                            onChange={(e) => {
                              const copia = [...galeriaEditable];
                              copia[i] = { ...copia[i], archivo: e.target.value };
                              actualizarContenido({ galeria: copia });
                            }}
                            className="studio-input flex-1 min-w-0 h-[30px] px-2 text-[11px]"
                          >
                            {Object.keys(IMAGEN_MAP).map((file) => (
                              <option key={file} value={file}>
                                {ETIQUETAS_IMAGEN[file] || file}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            aria-label={`Borrar foto ${i + 1}`}
                            onClick={() =>
                              actualizarContenido({
                                galeria: galeriaEditable.filter((_, idx) => idx !== i),
                              })
                            }
                            className="w-[30px] h-[30px] flex items-center justify-center rounded text-[#71717A] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          value={item.pie}
                          placeholder="Pie de foto"
                          onChange={(e) => {
                            const copia = [...galeriaEditable];
                            copia[i] = { ...copia[i], pie: e.target.value };
                            actualizarContenido({ galeria: copia });
                          }}
                          className="studio-input h-[28px] px-2 text-[11px]"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        actualizarContenido({
                          galeria: [
                            ...galeriaEditable,
                            {
                              archivo: ov.heroFile || sitioActivo.assets.heroFile || 'reformas.jpg',
                              pie: 'Detalle del local',
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Añadir foto
                    </button>
                  </GrupoInspector>
                )}
              </>
            )}

            {/* TAB: SEO Y LEGAL */}
            {tab === 'seo' && (
              <>
                <GrupoInspector titulo="Dirección pública" abiertoPorDefecto>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] font-mono text-[#71717A] dark:text-[#848894] shrink-0">
                      /
                    </span>
                    <input
                      value={slugBorrador}
                      onChange={(e) =>
                        setSlugBorrador(
                          e.target.value
                            .normalize('NFD')
                            .replace(/[\u0300-\u036f]/g, '')
                            .toLowerCase()
                            .replace(/[^a-z0-9-]+/g, '-')
                            .replace(/^-+/, '')
                            .slice(0, 48),
                        )
                      }
                      onBlur={guardarSlug}
                      placeholder="mi-negocio"
                      className="studio-input flex-1 min-w-0 h-[32px] px-2.5 font-mono text-[12px]"
                    />
                    <button
                      type="button"
                      onClick={guardarSlug}
                      className="px-2.5 h-[32px] rounded-md studio-btn-primary text-[12px] font-medium shrink-0 cursor-pointer"
                    >
                      Guardar
                    </button>
                  </div>
                  <p className="text-[11px] font-mono text-[#71717A] dark:text-[#848894] break-all">
                    {urlSitioPublica}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAbrirWebSola(sitioActivo.slug)}
                      className="inline-flex items-center justify-center gap-1.5 h-[34px] rounded-md studio-btn-secondary text-[12px] font-medium cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      Ver sola
                    </button>
                    <button
                      type="button"
                      onClick={copiarUrlPublica}
                      className="inline-flex items-center justify-center gap-1.5 h-[34px] rounded-md studio-btn-secondary text-[12px] font-medium cursor-pointer"
                    >
                      {copiadoUrl ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                      )}
                      {copiadoUrl ? 'Copiada' : 'Copiar URL'}
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={exportando}
                    onClick={descargarPublicacionPages}
                    className="w-full inline-flex items-center justify-center gap-1.5 h-[34px] rounded-md studio-btn-primary text-[12px] font-medium cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Descargar public/{sitioActivo.slug}/
                  </button>
                </GrupoInspector>

                <GrupoInspector titulo="Buscadores (SEO)" abiertoPorDefecto>
                  <label className="block">
                    <span className="text-[11px] text-[#71717A] dark:text-[#848894]">Título</span>
                    <input
                      value={ov.seoTitulo || ''}
                      onChange={(e) => actualizar({ seoTitulo: e.target.value })}
                      placeholder="Automático si queda vacío"
                      className="studio-input mt-0.5 h-[32px] px-2.5 text-[12px]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#71717A] dark:text-[#848894]">
                      Descripción
                    </span>
                    <textarea
                      rows={3}
                      value={ov.seoDescripcion || ''}
                      onChange={(e) => actualizar({ seoDescripcion: e.target.value })}
                      className="studio-input mt-0.5 px-2.5 py-1.5 text-[12px]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#71717A] dark:text-[#848894]">
                      Dominio propio (opcional)
                    </span>
                    <input
                      value={ov.dominio}
                      onChange={(e) => actualizar({ dominio: e.target.value })}
                      placeholder={urlSitioPublica}
                      className="studio-input mt-0.5 h-[32px] px-2.5 text-[12px] font-mono"
                    />
                  </label>
                </GrupoInspector>

                <GrupoInspector titulo="Datos legales (LSSI / RGPD)">
                  <input
                    value={ov.razonSocial}
                    onChange={(e) => actualizar({ razonSocial: e.target.value })}
                    placeholder="Razón social o titular"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                  <input
                    value={ov.identificadorFiscal}
                    onChange={(e) => actualizar({ identificadorFiscal: e.target.value })}
                    placeholder="CIF / NIF"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                  <input
                    value={ov.direccion}
                    onChange={(e) => actualizar({ direccion: e.target.value })}
                    placeholder="Dirección fiscal"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                  <input
                    value={ov.codigoPostal}
                    onChange={(e) => actualizar({ codigoPostal: e.target.value })}
                    placeholder="Código postal"
                    className="studio-input h-[32px] px-2.5 text-[12px]"
                  />
                </GrupoInspector>

                <GrupoInspector
                  titulo="Antes de publicar"
                  meta={erroresProd.length === 0 ? 'Listo' : `${erroresProd.length} pend.`}
                >
                  {erroresProd.length === 0 ? (
                    <div className="flex items-center gap-2 text-[12px] text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-md p-2.5">
                      <Check className="w-4 h-4 shrink-0" />
                      Todos los datos obligatorios están completos.
                    </div>
                  ) : (
                    <ul className="space-y-1 text-[12px] text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-md p-2.5">
                      {erroresProd.map((err) => (
                        <li key={err}>· {err}</li>
                      ))}
                    </ul>
                  )}
                  <button
                    type="button"
                    onClick={descargarOverrideProd}
                    className="w-full h-[34px] rounded-md studio-btn-secondary text-[12px] font-medium cursor-pointer"
                  >
                    Descargar {sitioActivo.id}.json
                  </button>
                </GrupoInspector>
              </>
            )}

            {/* TAB: AUDITORÍA */}
            {tab === 'inspector' && (
              <>
                <GrupoInspector titulo="Peso estimado" abiertoPorDefecto>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="border border-[#E4E4E7] dark:border-[#26282D] rounded-md py-2">
                      <span className="block text-[11px] text-[#71717A] dark:text-[#848894]">
                        HTML
                      </span>
                      <span className="font-mono text-[12px] font-semibold text-[#111315] dark:text-[#F4F5F7] tabular-nums">
                        {pesoKb(inspeccion.htmlBytes)}
                      </span>
                    </div>
                    <div className="border border-[#E4E4E7] dark:border-[#26282D] rounded-md py-2">
                      <span className="block text-[11px] text-[#71717A] dark:text-[#848894]">
                        CSS
                      </span>
                      <span className="font-mono text-[12px] font-semibold text-[#111315] dark:text-[#F4F5F7] tabular-nums">
                        {pesoKb(inspeccion.cssBytes)}
                      </span>
                    </div>
                    <div className="border border-[#E4E4E7] dark:border-[#26282D] rounded-md py-2">
                      <span className="block text-[11px] text-[#71717A] dark:text-[#848894]">
                        JS
                      </span>
                      <span className="font-mono text-[12px] font-semibold text-[#111315] dark:text-[#F4F5F7] tabular-nums">
                        {pesoKb(inspeccion.jsBytes)}
                      </span>
                    </div>
                  </div>
                </GrupoInspector>

                <GrupoInspector titulo="Contraste WCAG AA" abiertoPorDefecto>
                  <ul className="space-y-1.5 text-[12px]">
                    {inspeccion.contraste.map((par) => (
                      <li key={par.nombre} className="flex items-center justify-between gap-2">
                        <span className="text-[#52525B] dark:text-[#A1A1AA] truncate">
                          {par.nombre}
                        </span>
                        <span
                          className={`font-mono font-medium tabular-nums shrink-0 ${
                            par.cumpleAA
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {par.ratio}:1 {par.cumpleAA ? 'AA' : 'Bajo'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </GrupoInspector>

                <GrupoInspector titulo="Datos estructurados (JSON-LD)">
                  <pre className="text-[11px] font-mono bg-[#0D0E10] text-[#E4E4E7] rounded-md p-3 overflow-x-auto max-h-52 border border-[#26282D]">
                    {inspeccion.jsonLd}
                  </pre>
                </GrupoInspector>

                <div className="p-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={copiarHtml}
                    className="inline-flex items-center justify-center gap-1.5 h-[36px] rounded-md studio-btn-secondary text-[12px] font-medium cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    Copiar HTML
                  </button>
                  <button
                    type="button"
                    onClick={descargarConfigWebgen}
                    className="inline-flex items-center justify-center gap-1.5 h-[36px] rounded-md studio-btn-secondary text-[12px] font-medium cursor-pointer"
                  >
                    <FileJson className="w-3.5 h-3.5 shrink-0" />
                    .webgen.json
                  </button>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      <PublicarModal
        abierto={publicarAbierto}
        sitio={sitioActivo}
        override={ov}
        paletaId={paletaId}
        variante={variante}
        urlBase={urlBase}
        onCerrar={() => setPublicarAbierto(false)}
        onActualizarSlug={(nuevo) => {
          const final = onActualizarSlug(sitioActivo.id, nuevo);
          setSlugBorrador(final);
          return final;
        }}
        onVerEnApp={(slug) => onAbrirWebSola(slug)}
        onDescargarZip={() => void descargarZip()}
        onVolverInicio={onVolverInicio}
      />
    </div>
  );
}
