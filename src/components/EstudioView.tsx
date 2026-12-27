import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  Globe,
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
  type MetricaItem,
  type PaletaId,
  type SeccionesConfig,
  type ServicioItem,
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
import { limpiarSlug, urlPublicaSitio } from '../lib/rutasPublicas';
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
}

const PAGINAS: Array<{ id: PaginaPreview; label: string }> = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'aviso-legal', label: 'Aviso legal' },
  { id: 'privacidad', label: 'Privacidad' },
  { id: 'cookies', label: 'Cookies' },
  { id: '404', label: '404' },
];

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

  useEffect(() => {
    setSlugBorrador(sitioActivo.slug);
  }, [sitioActivo.id, sitioActivo.slug]);

  const slugMostrado = slugBorrador;
  const urlSitioPublica = urlPublicaSitio(urlBase, sitioActivo.slug);

  // En móvil no tiene sentido simular PC/Tablet; en tablet no tiene sentido simular PC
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
    avisar('Combinación de diseño aplicada.');
  }

  async function manejarSubidaFoto(e: ChangeEvent<HTMLInputElement>, campo: 'hero' | 'sec') {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await optimizarImagenCliente(file);
      if (campo === 'hero') actualizar({ fotoHeroDataUrl: dataUrl });
      else actualizar({ fotoSecDataUrl: dataUrl });
      avisar(`Imagen optimizada (${kb} KB).`);
    } catch (err) {
      avisar(err instanceof Error ? err.message : 'No se pudo procesar la imagen.');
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
    avisar(`HTML (${pagina}) descargado.`);
  }

  function descargarConfigTrama() {
    const payload = construirSitioExportJson(inspeccion.preparado);
    descargarArchivo(
      `${sitioActivo.slug}.webgen.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8',
    );
    avisar('Archivo .webgen.json exportado.');
  }

  function descargarOverrideProd() {
    const payload = construirOverrideJson(sitioActivo, ov, paletaId, variante);
    descargarArchivo(
      `${sitioActivo.id}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8',
    );
    avisar('Override de producción descargado.');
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
      avisar(`ZIP (${modo}) descargado.`);
    } finally {
      setExportando(false);
    }
  }

  async function copiarHtml() {
    await navigator.clipboard.writeText(obtenerHtmlPaginaActiva());
    avisar(`HTML (${pagina}) copiado al portapapeles.`);
  }

  async function copiarUrlPublica() {
    await navigator.clipboard.writeText(urlSitioPublica);
    setCopiadoUrl(true);
    avisar('Enlace público copiado.');
    setTimeout(() => setCopiadoUrl(false), 1800);
  }

  function guardarSlug() {
    const final = onActualizarSlug(sitioActivo.id, slugBorrador);
    setSlugBorrador(final);
    avisar(`Ruta actualizada: /${final}`);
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
      avisar(`Paquete public/${sitioActivo.slug}/ descargado.`);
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
            valor: sitioActivo.reputacion.resenas > 0 ? `${sitioActivo.reputacion.puntuacion.toFixed(1).replace('.', ',')} / 5` : 'Directo',
            etiqueta: sitioActivo.reputacion.resenas > 0 ? 'Valoración media' : 'Trato sin intermediarios',
          },
          {
            valor: sitioActivo.reputacion.resenas > 0 ? `${sitioActivo.reputacion.resenas}+` : 'A medida',
            etiqueta: sitioActivo.reputacion.resenas > 0 ? 'Opiniones reales' : sitioActivo.identidad.categoria,
          },
          {
            valor: sitioActivo.ubicacion.municipio || 'Online',
            etiqueta: sitioActivo.ubicacion.provincia || 'Atención cercana',
          },
        ];
  const testimoniosEditables: TestimonioItem[] =
    contenidoActual.testimonios && contenidoActual.testimonios.length > 0
      ? contenidoActual.testimonios
      : [
          { autor: 'Laura Serrano', rol: 'Cliente habitual', texto: 'Respuesta rápida, trato claro desde el primer momento y un resultado impecable.' },
          { autor: 'Carlos Mendoza', rol: 'Proyecto reciente', texto: 'Lo que más se agradece es la comunicación directa y la seriedad con los plazos acordados.' },
          { autor: 'Sofía Navarro', rol: 'Recomendación verificada', texto: 'Cuidaron todo con mucho criterio y nos lo pusieron muy fácil de principio a fin.' },
        ];

  const pesoKb = (b: number) => `${(b / 1024).toFixed(1)} KB`;

  const tabs: Array<{ id: TabEstudio; label: string; labelCorto: string }> = [
    { id: 'diseno', label: 'Diseño', labelCorto: 'Diseño' },
    { id: 'contenido', label: 'Contenido', labelCorto: 'Contenido' },
    { id: 'secciones', label: 'Secciones', labelCorto: 'Secciones' },
    { id: 'seo', label: 'SEO / Legal', labelCorto: 'SEO' },
    { id: 'inspector', label: 'Inspector', labelCorto: 'Inspector' },
  ];

  return (
    <div className="space-y-3.5 sm:space-y-4 min-w-0">
      {/* Barra de control superior del estudio */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2.5 xl:space-y-0 xl:flex xl:items-center xl:justify-between xl:gap-3">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-2.5 min-w-0">
          <select
            value={sitioActivo.id}
            onChange={(e) => {
              const nextId = e.target.value;
              const nextSitio = sitios.find((s) => s.id === nextId);
              if (nextSitio) setSlugBorrador(nextSitio.slug);
              onSeleccionarSitio(nextId);
            }}
            aria-label="Seleccionar sitio"
            className="w-full sm:w-auto sm:max-w-[260px] min-w-0 min-h-[42px] sm:min-h-0 text-base sm:text-sm font-medium rounded-md border border-slate-200 bg-slate-50 px-3 py-2 sm:py-1.5 text-slate-900"
          >
            {sitios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.identidad.nombre} ({s.ubicacion.municipio})
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={pagina}
              onChange={(e) => setPagina(e.target.value as PaginaPreview)}
              aria-label="Página de vista previa"
              className="flex-1 sm:flex-none min-w-[116px] min-h-[40px] sm:min-h-0 text-base sm:text-xs rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700"
            >
              {PAGINAS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>

            <div className="flex items-center border border-slate-200 rounded-md overflow-hidden text-xs shrink-0">
              <button
                type="button"
                onClick={() => setModo('demo')}
                className={`px-3 sm:px-2.5 min-h-[40px] sm:min-h-0 sm:py-1.5 font-medium ${modo === 'demo' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
              >
                Borrador
              </button>
              <button
                type="button"
                onClick={() => setModo('prod')}
                className={`px-3 sm:px-2.5 min-h-[40px] sm:min-h-0 sm:py-1.5 font-medium ${modo === 'prod' ? 'bg-emerald-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
              >
                Producción
              </button>
            </div>

            {/* Selector de tamaño solo visible cuando la pantalla es lo bastante grande para simularlo */}
            {!esMovil && (
              <div className="flex items-center border border-slate-200 rounded-md overflow-hidden bg-slate-50 shrink-0">
                {esEscritorio && (
                  <button
                    type="button"
                    onClick={() => setDispositivo('escritorio')}
                    aria-label="Vista escritorio"
                    title="Escritorio"
                    className={`p-1.5 ${dispositivoEfectivo === 'escritorio' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                  >
                    <Monitor className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDispositivo('tablet')}
                  aria-label="Vista tablet"
                  title="Tablet (768px)"
                  className={`p-1.5 ${dispositivoEfectivo === 'tablet' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                >
                  <Tablet className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDispositivo('movil')}
                  aria-label="Vista móvil"
                  title="Móvil (390px)"
                  className={`p-1.5 ${dispositivoEfectivo === 'movil' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                >
                  <Smartphone className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {estadoMsg && (
            <span className="w-full sm:w-auto text-xs font-medium text-emerald-700 sm:mr-1">
              {estadoMsg}
            </span>
          )}
          {confirmarReset ? (
            <div className="flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs">
              <span className="text-amber-900 font-medium">¿Deshacer cambios?</span>
              <button
                type="button"
                onClick={() => {
                  onRestablecerOverride(sitioActivo.id);
                  setConfirmarReset(false);
                  avisar('Cambios restablecidos.');
                }}
                className="px-2 py-1 rounded bg-amber-700 text-white font-semibold"
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setConfirmarReset(false)}
                className="px-2 py-1 rounded border border-amber-300 bg-white text-amber-900 font-medium"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmarReset(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-2.5 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Restablecer</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onAbrirWebSola(sitioActivo.slug, pagina)}
            className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-2.5 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-800"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>Abrir web</span>
          </button>
          <button
            type="button"
            onClick={descargarHtml}
            className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-2.5 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <Code2 className="w-3.5 h-3.5 shrink-0" />
            HTML
          </button>
          <button
            type="button"
            disabled={exportando}
            onClick={descargarZip}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            {exportando ? 'Exportando...' : 'Descargar .zip'}
          </button>
        </div>
      </div>

      {/* Conmutador sticky Editor / Vista previa en móvil y tablet */}
      <div className="sticky top-14 sm:top-16 z-20 -mx-1 px-1 py-1.5 bg-slate-50/95 backdrop-blur-sm xl:hidden">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/80 shadow-xs">
          <button
            type="button"
            onClick={() => {
              setPanelMovil('editor');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`min-h-[40px] text-xs font-semibold rounded-md transition-colors ${
              panelMovil === 'editor' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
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
            className={`min-h-[40px] text-xs font-semibold rounded-md transition-colors ${
              panelMovil === 'preview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Vista previa
          </button>
        </div>
      </div>

      {/* Área principal dividida */}
      <div className="grid xl:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Panel lateral izquierdo */}
        <aside
          className={`xl:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden min-w-0 ${
            panelMovil === 'preview' ? 'hidden xl:block' : 'block'
          }`}
        >
          <div className="flex overflow-x-auto no-scrollbar border-b border-slate-200 bg-slate-50 text-xs">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex-1 min-w-fit whitespace-nowrap py-2.5 px-3 sm:px-2 font-medium text-center border-b-2 transition-colors ${
                  tab === t.id
                    ? 'border-blue-700 text-blue-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span className="sm:hidden">{t.labelCorto}</span>
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>

          <div className="p-4 space-y-5 xl:max-h-[calc(100vh-12rem)] xl:overflow-y-auto">
            {/* TAB: DISEÑO */}
            {tab === 'diseno' && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Layout estructural
                  </span>
                  <button
                    type="button"
                    onClick={combinarAlAzar}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Combinar al azar
                  </button>
                </div>
                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
                  {(Object.entries(ETIQUETAS_VARIANTE) as Array<[VarianteId, string]>).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => actualizar({ variante: id })}
                      className={`px-3 py-2.5 rounded-md border text-xs font-medium text-left transition-colors ${
                        variante === id
                          ? 'border-blue-700 bg-blue-50 text-blue-800'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                    Paleta cromática (10 AA)
                  </span>
                  <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
                    {Object.values(PALETAS).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => actualizar({ paletaId: p.id, acentoPersonalizado: '' })}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-xs text-left transition-colors ${
                          paletaId === p.id && !acentoPersonalizado
                            ? 'border-blue-700 bg-blue-50 text-blue-900 font-medium'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="flex shrink-0 border border-black/10 rounded-sm overflow-hidden">
                          <span className="w-3 h-3.5" style={{ backgroundColor: p.fondo }} />
                          <span className="w-3 h-3.5" style={{ backgroundColor: p.acento }} />
                        </span>
                        <span className="truncate flex-1">{p.nombre}</span>
                        {p.esOscura && (
                          <span className="text-[10px] font-medium text-slate-400 shrink-0">Osc</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Color de acento propio
                    </span>
                    {acentoPersonalizado && (
                      <button
                        type="button"
                        onClick={() => actualizar({ acentoPersonalizado: '' })}
                        className="text-xs text-slate-500 hover:text-slate-800 underline"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={esHexValido(acentoPersonalizado) ? acentoPersonalizado : inspeccion.paleta.acento}
                      onChange={(e) => actualizar({ acentoPersonalizado: e.target.value.toUpperCase() })}
                      className="w-10 h-9 rounded border border-slate-200 cursor-pointer bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={acentoPersonalizado}
                      onChange={(e) => actualizar({ acentoPersonalizado: e.target.value })}
                      placeholder="#1D4ED8"
                      className="flex-1 rounded-md border border-slate-200 px-3 py-1.5 font-mono text-xs"
                    />
                  </div>
                  {!inspeccion.cumpleTodoAA && (
                    <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-2">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      Algún contraste de este color baja de 4.5:1. El motor ajusta automáticamente el texto del botón.
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                    Tipografía (Google Fonts)
                  </span>
                  <div className="space-y-1.5">
                    {Object.values(TIPOGRAFIAS).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => actualizar({ tipografiaId: t.id })}
                        className={`w-full px-3 py-2 rounded-md border text-left transition-colors ${
                          tipografiaId === t.id
                            ? 'border-blue-700 bg-blue-50 text-blue-900'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="text-xs font-semibold">{t.nombre}</div>
                        <div className="text-[11px] text-slate-500">{t.descripcion}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                    Estilo de bordes
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(ESTILOS_BORDE).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => actualizar({ estiloBorde: b.id })}
                        className={`py-2 px-2 rounded-md border text-xs font-medium ${
                          estiloBorde === b.id
                            ? 'border-blue-700 bg-blue-50 text-blue-800'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {b.nombre}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                    Textura de fondo
                  </span>
                  <div className="grid grid-cols-2 min-[380px]:grid-cols-4 gap-2">
                    {Object.values(TEXTURAS_FONDO).map((tx) => (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => actualizar({ texturaFondo: tx.id })}
                        className={`py-2 px-2 rounded-md border text-xs font-medium ${
                          texturaFondo === tx.id
                            ? 'border-blue-700 bg-blue-50 text-blue-800'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {tx.nombre}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                    Densidad espacial
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(DENSIDADES).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => actualizar({ densidad: d.id })}
                        className={`py-2 px-2 rounded-md border text-xs font-medium ${
                          densidad === d.id
                            ? 'border-blue-700 bg-blue-50 text-blue-800'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {d.nombre}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* TAB: CONTENIDO */}
            {tab === 'contenido' && (
              <>
                <div className="space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Datos y contacto
                  </span>
                  <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5">
                    <label className="min-[420px]:col-span-2 block">
                      <span className="text-[11px] text-slate-500">Nombre visible</span>
                      <input
                        value={ov.nombre ?? sitioActivo.identidad.nombre}
                        onChange={(e) => actualizar({ nombre: e.target.value })}
                        className="mt-0.5 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Categoría</span>
                      <input
                        value={ov.categoria ?? sitioActivo.identidad.categoria}
                        onChange={(e) => actualizar({ categoria: e.target.value })}
                        className="mt-0.5 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Ciudad</span>
                      <input
                        value={ov.municipio ?? sitioActivo.ubicacion.municipio}
                        onChange={(e) => actualizar({ municipio: e.target.value })}
                        className="mt-0.5 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Teléfono / WA</span>
                      <input
                        value={ov.telefono ?? sitioActivo.contacto.telefono}
                        onChange={(e) => actualizar({ telefono: e.target.value })}
                        className="mt-0.5 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Email</span>
                      <input
                        value={ov.email}
                        onChange={(e) => actualizar({ email: e.target.value })}
                        className="mt-0.5 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </label>
                    <label className="col-span-2 block">
                      <span className="text-[11px] text-slate-500">Horario (una línea por tramo)</span>
                      <textarea
                        rows={2}
                        value={ov.horario}
                        onChange={(e) => actualizar({ horario: e.target.value })}
                        placeholder="Lun–Vie 09:00–19:00"
                        className="mt-0.5 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </label>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Portada (Hero)
                  </span>
                  <input
                    value={contenidoActual.heroEtiqueta || ''}
                    onChange={(e) => actualizarContenido({ heroEtiqueta: e.target.value })}
                    placeholder="Etiqueta superior (opcional)"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={contenidoActual.heroTitulo || ''}
                    onChange={(e) => actualizarContenido({ heroTitulo: e.target.value })}
                    placeholder="Titular principal (vacío = nombre)"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={contenidoActual.heroSubtitulo || ''}
                    onChange={(e) => actualizarContenido({ heroSubtitulo: e.target.value })}
                    placeholder="Subtítulo o lema (vacío = automático)"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2">
                    <input
                      value={contenidoActual.ctaPrincipal || ''}
                      onChange={(e) => actualizarContenido({ ctaPrincipal: e.target.value })}
                      placeholder="Texto botón principal"
                      className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      value={contenidoActual.ctaSecundario || ''}
                      onChange={(e) => actualizarContenido({ ctaSecundario: e.target.value })}
                      placeholder="Botón secundario"
                      className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Métricas destacadas ({metricasEditables.length})
                  </span>
                  <div className="space-y-2">
                    {metricasEditables.map((m, i) => (
                      <div key={i} className="grid grid-cols-2 gap-1.5">
                        <input
                          value={m.valor}
                          placeholder="Dato (ej. 24h)"
                          onChange={(e) => {
                            const copia = [...metricasEditables];
                            copia[i] = { ...copia[i], valor: e.target.value };
                            actualizarContenido({ metricas: copia });
                          }}
                          className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                        />
                        <input
                          value={m.etiqueta}
                          placeholder="Etiqueta"
                          onChange={(e) => {
                            const copia = [...metricasEditables];
                            copia[i] = { ...copia[i], etiqueta: e.target.value };
                            actualizarContenido({ metricas: copia });
                          }}
                          className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Servicios ({serviciosEditables.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        actualizarContenido({
                          servicios: [
                            ...serviciosEditables,
                            { titulo: 'Nuevo servicio', desc: 'Descripción clara del servicio.' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                    >
                      <Plus className="w-3 h-3" /> Añadir
                    </button>
                  </div>
                  <input
                    value={contenidoActual.serviciosTitulo || ''}
                    onChange={(e) => actualizarContenido({ serviciosTitulo: e.target.value })}
                    placeholder="Título de sección (opcional)"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <div className="space-y-2">
                    {serviciosEditables.map((serv, i) => (
                      <div key={i} className="border border-slate-200 rounded-md p-2.5 space-y-1.5 bg-slate-50/60">
                        <div className="flex items-center gap-1.5">
                          <input
                            value={serv.titulo}
                            onChange={(e) => {
                              const copia = [...serviciosEditables];
                              copia[i] = { ...copia[i], titulo: e.target.value };
                              actualizarContenido({ servicios: copia });
                            }}
                            className="flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                          />
                          <button
                            type="button"
                            aria-label={`Eliminar servicio ${serv.titulo}`}
                            onClick={() =>
                              actualizarContenido({
                                servicios: serviciosEditables.filter((_, idx) => idx !== i),
                              })
                            }
                            className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-slate-400 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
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
                          className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Cómo trabajamos ({pasosEditables.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        actualizarContenido({
                          pasos: [
                            ...pasosEditables,
                            { titulo: `0${pasosEditables.length + 1}. Nuevo paso`, desc: 'Explica este paso.' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                    >
                      <Plus className="w-3 h-3" /> Añadir
                    </button>
                  </div>
                  <input
                    value={contenidoActual.procesoTitulo || ''}
                    onChange={(e) => actualizarContenido({ procesoTitulo: e.target.value })}
                    placeholder="Título de sección (opcional)"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  {pasosEditables.map((paso, i) => (
                    <div key={i} className="border border-slate-200 rounded-md p-2 space-y-1 bg-slate-50/60">
                      <div className="flex items-center gap-1.5">
                        <input
                          value={paso.titulo}
                          onChange={(e) => {
                            const copia = [...pasosEditables];
                            copia[i] = { ...copia[i], titulo: e.target.value };
                            actualizarContenido({ pasos: copia });
                          }}
                          className="flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                        />
                        <button
                          type="button"
                          aria-label={`Eliminar paso ${paso.titulo}`}
                          onClick={() =>
                            actualizarContenido({ pasos: pasosEditables.filter((_, idx) => idx !== i) })
                          }
                          className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-slate-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        value={paso.desc}
                        onChange={(e) => {
                          const copia = [...pasosEditables];
                          copia[i] = { ...copia[i], desc: e.target.value };
                          actualizarContenido({ pasos: copia });
                        }}
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600"
                      />
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Preguntas frecuentes ({faqsEditables.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        actualizarContenido({
                          faqs: [...faqsEditables, { q: 'Nueva pregunta', a: 'Respuesta clara.' }],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                    >
                      <Plus className="w-3 h-3" /> Añadir
                    </button>
                  </div>
                  {faqsEditables.map((faq, i) => (
                    <div key={i} className="border border-slate-200 rounded-md p-2 space-y-1 bg-slate-50/60">
                      <div className="flex items-center gap-1.5">
                        <input
                          value={faq.q}
                          onChange={(e) => {
                            const copia = [...faqsEditables];
                            copia[i] = { ...copia[i], q: e.target.value };
                            actualizarContenido({ faqs: copia });
                          }}
                          className="flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                        />
                        <button
                          type="button"
                          aria-label={`Eliminar pregunta ${faq.q}`}
                          onClick={() =>
                            actualizarContenido({ faqs: faqsEditables.filter((_, idx) => idx !== i) })
                          }
                          className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-slate-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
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
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600"
                      />
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Testimonios ({testimoniosEditables.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        actualizarContenido({
                          testimonios: [
                            ...testimoniosEditables,
                            { autor: 'Nombre cliente', rol: 'Proyecto reciente', texto: 'Escribe aquí una reseña breve.' },
                          ],
                        });
                        if (seccionesActuales.mostrarTestimonios !== true) {
                          actualizarSeccion('mostrarTestimonios', true);
                        }
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                    >
                      <Plus className="w-3 h-3" /> Añadir
                    </button>
                  </div>
                  {seccionesActuales.mostrarTestimonios !== true && (
                    <p className="text-[11px] text-slate-500">
                      Actívalos en la pestaña Secciones para mostrarlos en la web.
                    </p>
                  )}
                  {testimoniosEditables.map((t, i) => (
                    <div key={i} className="border border-slate-200 rounded-md p-2 space-y-1.5 bg-slate-50/60">
                      <div className="flex items-center gap-1.5">
                        <input
                          value={t.autor}
                          placeholder="Autor"
                          onChange={(e) => {
                            const copia = [...testimoniosEditables];
                            copia[i] = { ...copia[i], autor: e.target.value };
                            actualizarContenido({ testimonios: copia });
                          }}
                          className="flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                        />
                        <input
                          value={t.rol}
                          placeholder="Cargo / contexto"
                          onChange={(e) => {
                            const copia = [...testimoniosEditables];
                            copia[i] = { ...copia[i], rol: e.target.value };
                            actualizarContenido({ testimonios: copia });
                          }}
                          className="w-28 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600"
                        />
                        <button
                          type="button"
                          aria-label={`Eliminar testimonio ${t.autor}`}
                          onClick={() =>
                            actualizarContenido({
                              testimonios: testimoniosEditables.filter((_, idx) => idx !== i),
                            })
                          }
                          className="p-1.5 min-w-[32px] min-h-[32px] flex items-center justify-center rounded text-slate-400 hover:text-red-600 hover:bg-red-50"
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
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600"
                      />
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Banner CTA final y pie
                  </span>
                  <input
                    value={contenidoActual.ctaFinalTitulo || ''}
                    onChange={(e) => actualizarContenido({ ctaFinalTitulo: e.target.value })}
                    placeholder="Titular del cierre (opcional)"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={contenidoActual.ctaFinalSubtitulo || ''}
                    onChange={(e) => actualizarContenido({ ctaFinalSubtitulo: e.target.value })}
                    placeholder="Subtítulo del cierre (opcional)"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={contenidoActual.ctaFinalBoton || ''}
                    onChange={(e) => actualizarContenido({ ctaFinalBoton: e.target.value })}
                    placeholder="Texto del botón final"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={contenidoActual.pieLema || ''}
                    onChange={(e) => actualizarContenido({ pieLema: e.target.value })}
                    placeholder="Lema breve del footer (opcional)"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </>
            )}

            {/* TAB: SECCIONES E IMÁGENES */}
            {tab === 'secciones' && (
              <>
                <div className="space-y-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Visibilidad de secciones
                  </span>
                  {(
                    [
                      ['mostrarFranja', 'Franja de datos destacados'],
                      ['mostrarSobre', 'Sobre nosotros / galería'],
                      ['mostrarServicios', 'Servicios principales'],
                      ['mostrarProceso', 'Cómo trabajamos (pasos)'],
                      ['mostrarTestimonios', 'Testimonios / opiniones'],
                      ['mostrarFaq', 'Preguntas frecuentes'],
                      ['mostrarCtaFinal', 'Banner CTA final'],
                      ['mostrarContacto', 'Bloque de contacto'],
                      ['mostrarFlotante', 'Botón flotante de contacto'],
                    ] as Array<[keyof SeccionesConfig, string]>
                  ).map(([clave, label]) => (
                    <label
                      key={clave}
                      className="flex items-center justify-between gap-3 py-3 sm:py-2 px-3 rounded-md border border-slate-200 text-sm sm:text-xs text-slate-700 cursor-pointer hover:bg-slate-50"
                    >
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        checked={
                          clave === 'mostrarTestimonios'
                            ? seccionesActuales[clave] === true
                            : seccionesActuales[clave] !== false
                        }
                        onChange={(e) => actualizarSeccion(clave, e.target.checked)}
                        className="w-5 h-5 sm:w-4 sm:h-4 rounded border-slate-300 accent-blue-700 shrink-0"
                      />
                    </label>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Fotografía principal (Hero)
                  </span>
                  <select
                    value={ov.heroFile || sitioActivo.assets.heroFile || 'mecanica.jpg'}
                    onChange={(e) => actualizar({ heroFile: e.target.value, fotoHeroDataUrl: undefined })}
                    className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs"
                  >
                    {Object.keys(IMAGEN_MAP).map((file) => (
                      <option key={file} value={file}>
                        {ETIQUETAS_IMAGEN[file] || file}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center justify-center gap-2 py-2 px-3 rounded-md border border-dashed border-slate-300 hover:border-blue-600 text-xs font-medium text-slate-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Subir foto propia (se comprime &lt;240 KB)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => manejarSubidaFoto(e, 'hero')}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Fotografía secundaria
                  </span>
                  <select
                    value={ov.secundariaFile || sitioActivo.assets.secundariaFile || 'recepcion.jpg'}
                    onChange={(e) => actualizar({ secundariaFile: e.target.value, fotoSecDataUrl: undefined })}
                    className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs"
                  >
                    {Object.keys(IMAGEN_MAP).map((file) => (
                      <option key={file} value={file}>
                        {ETIQUETAS_IMAGEN[file] || file}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center justify-center gap-2 py-2 px-3 rounded-md border border-dashed border-slate-300 hover:border-blue-600 text-xs font-medium text-slate-700 cursor-pointer">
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
              </>
            )}

            {/* TAB: SEO Y LEGAL */}
            {tab === 'seo' && (
              <>
                <div className="space-y-2.5 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <Globe className="w-3.5 h-3.5 text-blue-700" />
                    <span>URL pública en Pages</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono text-slate-400 shrink-0">/</span>
                    <input
                      value={slugMostrado}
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
                      placeholder="web-1"
                      className="flex-1 min-w-0 rounded-md border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={guardarSlug}
                      className="px-2.5 py-1.5 rounded-md bg-slate-900 text-white text-xs font-medium shrink-0"
                    >
                      Aplicar
                    </button>
                  </div>
                  <p className="text-[11px] font-mono text-slate-500 break-all">{urlSitioPublica}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onAbrirWebSola(sitioActivo.slug)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-800"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      Abrir sola
                    </button>
                    <button
                      type="button"
                      onClick={copiarUrlPublica}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-800"
                    >
                      {copiadoUrl ? <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
                      {copiadoUrl ? 'Copiada' : 'Copiar URL'}
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={exportando}
                    onClick={descargarPublicacionPages}
                    className="w-full inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-md bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Descargar para public/{sitioActivo.slug}/ (.zip)
                  </button>
                </div>

                <div className="space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Metadatos SEO
                  </span>
                  <label className="block">
                    <span className="text-[11px] text-slate-500">Título &lt;title&gt;</span>
                    <input
                      value={ov.seoTitulo || ''}
                      onChange={(e) => actualizar({ seoTitulo: e.target.value })}
                      placeholder="Auto si queda vacío"
                      className="mt-0.5 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-500">Meta descripción</span>
                    <textarea
                      rows={3}
                      value={ov.seoDescripcion || ''}
                      onChange={(e) => actualizar({ seoDescripcion: e.target.value })}
                      className="mt-0.5 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-500">
                      Dominio propio externo <span className="text-slate-400">(opcional)</span>
                    </span>
                    <input
                      value={ov.dominio}
                      onChange={(e) => actualizar({ dominio: e.target.value })}
                      placeholder={urlSitioPublica}
                      className="mt-0.5 w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
                    />
                  </label>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Datos legales (LSSI / RGPD)
                  </span>
                  <input
                    value={ov.razonSocial}
                    onChange={(e) => actualizar({ razonSocial: e.target.value })}
                    placeholder="Razón social o titular"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={ov.identificadorFiscal}
                    onChange={(e) => actualizar({ identificadorFiscal: e.target.value })}
                    placeholder="CIF / NIF"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={ov.direccion}
                    onChange={(e) => actualizar({ direccion: e.target.value })}
                    placeholder="Dirección fiscal completa"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={ov.codigoPostal}
                    onChange={(e) => actualizar({ codigoPostal: e.target.value })}
                    placeholder="Código postal"
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Checklist de publicación
                  </span>
                  {erroresProd.length === 0 ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md p-2.5">
                      <Check className="w-4 h-4 shrink-0" />
                      Sitio completo y listo para publicar en modo producción.
                    </div>
                  ) : (
                    <ul className="space-y-1 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-3">
                      {erroresProd.map((err) => (
                        <li key={err}>• {err}</li>
                      ))}
                    </ul>
                  )}
                  <button
                    type="button"
                    onClick={descargarOverrideProd}
                    className="w-full mt-2 min-h-[42px] sm:min-h-0 py-2 px-3 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
                  >
                    Descargar configuración de producción ({sitioActivo.id}.json)
                  </button>
                </div>
              </>
            )}

            {/* TAB: INSPECTOR */}
            {tab === 'inspector' && (
              <>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="border border-slate-200 rounded-md p-2.5">
                    <span className="block text-[11px] text-slate-500">HTML</span>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {pesoKb(inspeccion.htmlBytes)}
                    </span>
                  </div>
                  <div className="border border-slate-200 rounded-md p-2.5">
                    <span className="block text-[11px] text-slate-500">CSS</span>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {pesoKb(inspeccion.cssBytes)}
                    </span>
                  </div>
                  <div className="border border-slate-200 rounded-md p-2.5">
                    <span className="block text-[11px] text-slate-500">JS</span>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {pesoKb(inspeccion.jsBytes)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Contraste WCAG AA activo
                  </span>
                  <ul className="space-y-1.5 text-xs border border-slate-200 rounded-md p-3">
                    {inspeccion.contraste.map((par) => (
                      <li key={par.nombre} className="flex items-center justify-between gap-2">
                        <span className="text-slate-600 truncate">{par.nombre}</span>
                        <span
                          className={`font-mono font-medium tabular-nums shrink-0 ${
                            par.cumpleAA ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {par.ratio}:1 {par.cumpleAA ? 'AA' : 'Bajo'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                    Schema.org (JSON-LD)
                  </span>
                  <pre className="text-[11px] font-mono bg-slate-900 text-slate-200 rounded-md p-3 overflow-x-auto max-h-52">
                    {inspeccion.jsonLd}
                  </pre>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={copiarHtml}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-0 py-2 px-3 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    Copiar HTML
                  </button>
                  <button
                    type="button"
                    onClick={descargarConfigTrama}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-0 py-2 px-3 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
                  >
                    <FileJson className="w-3.5 h-3.5 shrink-0" />
                    .webgen.json
                  </button>
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Vista previa en vivo */}
        <div
          className={`xl:col-span-8 min-w-0 overflow-x-auto ${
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
            altoClassName="h-[calc(100dvh-21rem)] min-h-[380px] max-h-[760px] xl:h-[calc(100vh-11rem)]"
          />
        </div>
      </div>
    </div>
  );
}
