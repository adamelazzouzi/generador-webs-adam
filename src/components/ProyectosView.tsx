import { useMemo, useState, type ChangeEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  LayoutGrid,
  Link2,
  List,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ETIQUETAS_SECTOR,
  ETIQUETAS_VARIANTE,
  type Cliente,
  type ClienteOverride,
  type PaletaId,
  type SectorId,
  type VarianteId,
} from '../types';
import { IMAGENES_SUBNICHO, PALETAS } from '../lib/tema';
import { IMAGEN_MAP, generarZipProduccionEnNavegador } from '../lib/motorBridge';
import { parsearBackupCompleto, type BackupCompleto } from '../lib/almacen';
import { descargarBlob } from '../lib/htmlExport';
import { urlPublicaSitio } from '../lib/rutasPublicas';
import { useViewport } from '../lib/useViewport';

interface ProyectosViewProps {
  sitios: Cliente[];
  overridesMap: Record<string, ClienteOverride>;
  urlBase: string;
  onAbrirEstudio: (id: string) => void;
  onAbrirWebSola: (slug: string) => void;
  onDuplicar: (id: string) => void;
  onEliminar: (id: string) => void;
  onIrAGenerar: () => void;
  onRestaurarBackup: (backup: BackupCompleto) => void;
}

export function ProyectosView({
  sitios,
  overridesMap,
  urlBase,
  onAbrirEstudio,
  onAbrirWebSola,
  onDuplicar,
  onEliminar,
  onIrAGenerar,
  onRestaurarBackup,
}: ProyectosViewProps) {
  const { esMovil } = useViewport();
  const [vista, setVista] = useState<'grid' | 'tabla'>('grid');
  const [busqueda, setBusqueda] = useState('');
  const [sectorFiltro, setSectorFiltro] = useState<'todos' | SectorId>('todos');
  const [campanaFiltro, setCampanaFiltro] = useState<string>('todas');
  const [varianteFiltro, setVarianteFiltro] = useState<'todas' | VarianteId>('todas');
  const [paletaFiltro, setPaletaFiltro] = useState<'todas' | PaletaId>('todas');
  const [descargandoId, setDescargandoId] = useState<string | null>(null);
  const [confirmarBorrarId, setConfirmarBorrarId] = useState<string | null>(null);
  const [copiadoId, setCopiadoId] = useState<string | null>(null);
  const [errorBackup, setErrorBackup] = useState('');

  async function copiarUrlSitio(s: Cliente) {
    await navigator.clipboard.writeText(urlPublicaSitio(urlBase, s.slug));
    setCopiadoId(s.id);
    setTimeout(() => setCopiadoId(null), 1600);
  }

  const vistaEfectiva = esMovil ? 'grid' : vista;

  const hayFiltrosActivos =
    Boolean(busqueda.trim()) ||
    sectorFiltro !== 'todos' ||
    campanaFiltro !== 'todas' ||
    varianteFiltro !== 'todas' ||
    paletaFiltro !== 'todas';

  function limpiarFiltros() {
    setBusqueda('');
    setSectorFiltro('todos');
    setCampanaFiltro('todas');
    setVarianteFiltro('todas');
    setPaletaFiltro('todas');
  }

  const campanas = useMemo(() => {
    const set = new Set<string>();
    for (const s of sitios) {
      if (s.identidad.campana) set.add(s.identidad.campana);
    }
    return Array.from(set).sort();
  }, [sitios]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return sitios.filter((s) => {
      const ov = overridesMap[s.id];
      const nombre = (ov?.nombre || s.identidad.nombre).toLowerCase();
      const municipio = (ov?.municipio || s.ubicacion.municipio).toLowerCase();
      const categoria = (ov?.categoria || s.identidad.categoria).toLowerCase();
      const sector = (s.identidad.sector || 'talleres') as SectorId;
      const variante = ov?.variante || s.tema.variante || 'editorial';
      const paleta = ov?.paletaId || s.tema.paletaId;

      if (q && !nombre.includes(q) && !municipio.includes(q) && !categoria.includes(q) && !s.slug.includes(q)) {
        return false;
      }
      if (sectorFiltro !== 'todos' && sector !== sectorFiltro) return false;
      if (campanaFiltro !== 'todas' && (s.identidad.campana || 'general') !== campanaFiltro) return false;
      if (varianteFiltro !== 'todas' && variante !== varianteFiltro) return false;
      if (paletaFiltro !== 'todas' && paleta !== paletaFiltro) return false;
      return true;
    });
  }, [sitios, overridesMap, busqueda, sectorFiltro, campanaFiltro, varianteFiltro, paletaFiltro]);

  const sectoresActivos = useMemo(
    () => new Set(sitios.map((s) => s.identidad.sector || 'talleres')).size,
    [sitios],
  );
  const personalizados = useMemo(
    () => Object.keys(overridesMap).filter((id) => sitios.some((s) => s.id === id)).length,
    [overridesMap, sitios],
  );

  async function descargarSitioZip(s: Cliente) {
    setDescargandoId(s.id);
    try {
      const ov = overridesMap[s.id];
      const paletaId = ov?.paletaId || s.tema.paletaId;
      const variante = ov?.variante || s.tema.variante || 'editorial';
      const blob = await generarZipProduccionEnNavegador(s, {
        modo: 'demo',
        paletaId,
        variante,
        override: ov,
        urlBase,
      });
      descargarBlob(`${s.slug}.zip`, blob);
    } finally {
      setDescargandoId(null);
    }
  }

  function obtenerMiniatura(s: Cliente) {
    const ov = overridesMap[s.id];
    if (ov?.fotoHeroDataUrl) return ov.fotoHeroDataUrl;
    const heroFile = ov?.heroFile || s.assets.heroFile;
    if (heroFile && IMAGEN_MAP[heroFile]) return IMAGEN_MAP[heroFile];
    return IMAGENES_SUBNICHO[s.identidad.subnicho] || IMAGEN_MAP['mecanica.jpg'];
  }

  async function manejarRestaurarDesdeVacio(e: ChangeEvent<HTMLInputElement>) {
    setErrorBackup('');
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    try {
      const texto = await archivo.text();
      const backup = parsearBackupCompleto(texto, urlBase);
      onRestaurarBackup(backup);
    } catch (err) {
      setErrorBackup(err instanceof Error ? err.message : 'No se pudo leer la copia de seguridad.');
    }
  }

  if (sitios.length === 0) {
    return (
      <div className="space-y-6 min-w-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111315] dark:text-[#F4F5F7]">
            Proyectos
          </h1>
          <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1">
            Todos los sitios se guardan en local en este navegador.
          </p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#141518] border border-dashed border-[#D4D4D8] dark:border-[#34373E] rounded-lg py-16 px-6 text-center">
          <p className="text-[15px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
            No hay ningún sitio guardado
          </p>
          <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1.5 max-w-md mx-auto leading-relaxed">
            Crea el primero desde el formulario, pega notas de un negocio, importa un archivo CSV o recupera una copia de seguridad.
          </p>
          {errorBackup && (
            <p className="mt-4 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-md px-3 py-2 max-w-md mx-auto">
              {errorBackup}
            </p>
          )}
          <div className="mt-6 flex flex-col sm:flex-row justify-center gap-2.5">
            <button
              type="button"
              onClick={onIrAGenerar}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 h-[40px] rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              Crear primera web
            </button>
            <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 h-[40px] rounded-md studio-btn-secondary text-[13px] font-medium cursor-pointer">
              <Upload className="w-4 h-4 shrink-0" />
              Restaurar copia (.json)
              <input
                type="file"
                accept=".json,application/json"
                onChange={manejarRestaurarDesdeVacio}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 min-w-0">
      {/* Cabecera limpia con resumen en línea sin cajas */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111315] dark:text-[#F4F5F7]">
            Proyectos
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-[#52525B] dark:text-[#A1A1AA] tabular-nums">
            <span>
              {sitios.length} {sitios.length === 1 ? 'sitio' : 'sitios'}
            </span>
            <span aria-hidden="true" className="text-[#D4D4D8] dark:text-[#34373E]">·</span>
            <span>
              {sectoresActivos} {sectoresActivos === 1 ? 'sector' : 'sectores'}
            </span>
            <span aria-hidden="true" className="text-[#D4D4D8] dark:text-[#34373E]">·</span>
            <span>
              {personalizados} {personalizados === 1 ? 'editado' : 'editados'}
            </span>
            {hayFiltrosActivos && (
              <>
                <span aria-hidden="true" className="text-[#D4D4D8] dark:text-[#34373E]">·</span>
                <span className="text-[#111315] dark:text-[#F4F5F7] font-medium">
                  {filtrados.length} visibles
                </span>
              </>
            )}
          </div>
        </div>

        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={limpiarFiltros}
            className="text-[13px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline self-start sm:self-auto shrink-0 cursor-pointer"
          >
            Quitar filtros
          </button>
        )}
      </div>

      {/* Barra de filtros en una sola línea limpia */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 pb-4 border-b border-[#E4E4E7] dark:border-[#26282D]">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#71717A] dark:text-[#848894] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, ciudad o ruta…"
            aria-label="Buscar sitios"
            className="studio-input h-[38px] pl-9 pr-9 text-[13px]"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => setBusqueda('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#71717A] hover:text-[#111315] dark:hover:text-[#F4F5F7]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex items-center gap-2 shrink-0">
          <select
            value={sectorFiltro}
            onChange={(e) => setSectorFiltro(e.target.value as 'todos' | SectorId)}
            aria-label="Filtrar por sector"
            className="studio-input h-[38px] lg:w-auto px-2.5 text-[13px]"
          >
            <option value="todos">Sector: todos</option>
            {Object.entries(ETIQUETAS_SECTOR).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={campanaFiltro}
            onChange={(e) => setCampanaFiltro(e.target.value)}
            aria-label="Filtrar por lote"
            className="studio-input h-[38px] lg:w-auto px-2.5 text-[13px]"
          >
            <option value="todas">Lote: todos</option>
            {campanas.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={varianteFiltro}
            onChange={(e) => setVarianteFiltro(e.target.value as 'todas' | VarianteId)}
            aria-label="Filtrar por diseño"
            className="studio-input h-[38px] lg:w-auto px-2.5 text-[13px]"
          >
            <option value="todas">Diseño: todos</option>
            {Object.entries(ETIQUETAS_VARIANTE).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={paletaFiltro}
            onChange={(e) => setPaletaFiltro(e.target.value as 'todas' | PaletaId)}
            aria-label="Filtrar por paleta"
            className="studio-input h-[38px] lg:w-auto px-2.5 text-[13px]"
          >
            <option value="todas">Paleta: todas</option>
            {Object.values(PALETAS).map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>

          {!esMovil && (
            <div className="hidden sm:flex items-center p-0.5 border border-[#E4E4E7] dark:border-[#26282D] rounded-md bg-[#F4F4F5] dark:bg-[#1C1E22] shrink-0 h-[38px]">
              <button
                type="button"
                onClick={() => setVista('grid')}
                aria-label="Vista en cuadrícula"
                title="Cuadrícula"
                className={`h-[30px] w-[30px] inline-flex items-center justify-center rounded transition-colors cursor-pointer ${
                  vista === 'grid'
                    ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] shadow-2xs'
                    : 'text-[#71717A] dark:text-[#848894] hover:text-[#111315] dark:hover:text-[#F4F5F7]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setVista('tabla')}
                aria-label="Vista en tabla"
                title="Tabla"
                className={`h-[30px] w-[30px] inline-flex items-center justify-center rounded transition-colors cursor-pointer ${
                  vista === 'tabla'
                    ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] shadow-2xs'
                    : 'text-[#71717A] dark:text-[#848894] hover:text-[#111315] dark:hover:text-[#F4F5F7]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Estado sin resultados */}
      {filtrados.length === 0 ? (
        <div className="bg-[#FFFFFF] dark:bg-[#141518] border border-dashed border-[#D4D4D8] dark:border-[#34373E] rounded-lg py-14 px-6 text-center">
          <p className="text-[15px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
            Ningún sitio coincide con esos filtros
          </p>
          <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1 max-w-md mx-auto">
            Prueba a borrar la búsqueda o crea un nuevo sitio desde la pestaña Generar.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2">
            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className="w-full sm:w-auto px-4 h-[38px] rounded-md studio-btn-secondary text-[13px] font-medium cursor-pointer"
              >
                Ver todos
              </button>
            )}
            <button
              type="button"
              onClick={onIrAGenerar}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 h-[38px] rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nueva web
            </button>
          </div>
        </div>
      ) : vistaEfectiva === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrados.map((s) => {
            const ov = overridesMap[s.id];
            const nombre = ov?.nombre || s.identidad.nombre;
            const municipio = ov?.municipio || s.ubicacion.municipio;
            const provincia = ov?.provincia || s.ubicacion.provincia;
            const categoria = ov?.categoria || s.identidad.categoria;
            const paleta = PALETAS[ov?.paletaId || s.tema.paletaId] || PALETAS['acero-azul'];
            const variante = (ov?.variante || s.tema.variante || 'editorial') as VarianteId;
            const confirmando = confirmarBorrarId === s.id;
            const acento = ov?.acentoPersonalizado || paleta.acento;

            return (
              <article
                key={s.id}
                className="bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg overflow-hidden flex flex-col hover:border-[#D4D4D8] dark:hover:border-[#34373E] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onAbrirEstudio(s.id)}
                  aria-label={`Abrir ${nombre} en Estudio`}
                  className="relative h-36 bg-[#F4F4F5] dark:bg-[#1C1E22] overflow-hidden block w-full text-left cursor-pointer group"
                >
                  <img
                    src={obtenerMiniatura(s)}
                    alt={nombre}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                </button>

                <div className="p-4 flex-1 flex flex-col gap-3">
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-[14px] font-semibold text-[#111315] dark:text-[#F4F5F7] truncate">
                        {nombre}
                      </h2>
                      <span
                        className="w-2.5 h-2.5 rounded-xs border border-black/15 dark:border-white/20 shrink-0 mt-1"
                        style={{ backgroundColor: acento }}
                        title={paleta.nombre}
                      />
                    </div>
                    <p className="text-[12px] text-[#52525B] dark:text-[#A1A1AA] mt-0.5 truncate">
                      {categoria} · {municipio}
                      {provincia && provincia !== municipio ? `, ${provincia}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[12px] border-t border-[#E4E4E7] dark:border-[#26282D] pt-2.5">
                    <span className="font-mono text-[#52525B] dark:text-[#A1A1AA] truncate">
                      /{s.slug}
                    </span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => copiarUrlSitio(s)}
                        aria-label={`Copiar enlace de ${nombre}`}
                        title={`Copiar ${urlPublicaSitio(urlBase, s.slug)}`}
                        className="inline-flex items-center gap-1 px-2 h-[28px] rounded text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111315] dark:hover:text-[#F4F5F7] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] cursor-pointer"
                      >
                        {copiadoId === s.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Link2 className="w-3.5 h-3.5" />
                        )}
                        <span>{copiadoId === s.id ? 'Copiada' : 'URL'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAbrirWebSola(s.slug)}
                        aria-label={`Ver ${nombre} a pantalla completa`}
                        title="Abrir web"
                        className="inline-flex items-center gap-1 px-2 h-[28px] rounded text-[11px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Ver</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-[#71717A] dark:text-[#848894] -mt-1.5">
                    <span>{ETIQUETAS_VARIANTE[variante]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{paleta.nombre}</span>
                  </div>

                  {confirmando ? (
                    <div className="flex items-center justify-between gap-2 pt-1 mt-auto rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 px-3 py-2 text-xs">
                      <span className="font-medium text-red-800 dark:text-red-200">
                        ¿Borrar este sitio?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onEliminar(s.id);
                            setConfirmarBorrarId(null);
                          }}
                          className="px-2.5 h-[28px] rounded bg-red-700 hover:bg-red-800 text-white font-medium cursor-pointer"
                        >
                          Sí
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmarBorrarId(null)}
                          className="px-2.5 h-[28px] rounded border border-red-200 dark:border-red-800 bg-white dark:bg-[#141518] text-red-800 dark:text-red-200 font-medium cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 pt-1 mt-auto">
                      <button
                        type="button"
                        onClick={() => onAbrirEstudio(s.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 h-[36px] rounded-md studio-btn-primary text-[12px] font-medium cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicar(s.id)}
                        aria-label={`Duplicar ${nombre}`}
                        title="Duplicar"
                        className="w-[36px] h-[36px] inline-flex items-center justify-center rounded-md studio-btn-secondary text-[#52525B] dark:text-[#A1A1AA] cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => descargarSitioZip(s)}
                        disabled={descargandoId === s.id}
                        aria-label={`Descargar ZIP de ${nombre}`}
                        title="Descargar ZIP"
                        className="w-[36px] h-[36px] inline-flex items-center justify-center rounded-md studio-btn-secondary text-[#52525B] dark:text-[#A1A1AA] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmarBorrarId(s.id)}
                        aria-label={`Borrar ${nombre}`}
                        title="Borrar"
                        className="w-[36px] h-[36px] inline-flex items-center justify-center rounded-md studio-btn-secondary text-[#71717A] dark:text-[#848894] hover:!text-red-700 dark:hover:!text-red-400 hover:!border-red-300 dark:hover:!border-red-900 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg overflow-x-auto">
          <table className="w-full min-w-[700px] text-[13px] text-left">
            <thead className="border-b border-[#E4E4E7] dark:border-[#26282D] text-[12px] text-[#71717A] dark:text-[#848894]">
              <tr className="h-[38px]">
                <th className="px-4 font-medium">Sitio</th>
                <th className="px-4 font-medium">Ciudad</th>
                <th className="px-4 font-medium">Sector</th>
                <th className="px-4 font-medium">Diseño</th>
                <th className="px-4 font-medium">Paleta</th>
                <th className="px-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#26282D]">
              {filtrados.map((s) => {
                const ov = overridesMap[s.id];
                const nombre = ov?.nombre || s.identidad.nombre;
                const municipio = ov?.municipio || s.ubicacion.municipio;
                const sector = (s.identidad.sector || 'talleres') as SectorId;
                const paleta = PALETAS[ov?.paletaId || s.tema.paletaId] || PALETAS['acero-azul'];
                const variante = (ov?.variante || s.tema.variante || 'editorial') as VarianteId;
                const confirmando = confirmarBorrarId === s.id;

                return (
                  <tr
                    key={s.id}
                    className="h-[44px] hover:bg-[#FAFAFA] dark:hover:bg-[#1C1E22]/60 transition-colors"
                  >
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        onClick={() => onAbrirEstudio(s.id)}
                        className="text-left group cursor-pointer"
                      >
                        <div className="font-medium text-[#111315] dark:text-[#F4F5F7] group-hover:underline">
                          {nombre}
                        </div>
                        <div className="text-[11px] text-[#71717A] dark:text-[#848894] font-mono">
                          /{s.slug}
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-2 text-[#52525B] dark:text-[#A1A1AA]">{municipio}</td>
                    <td className="px-4 py-2 text-[#52525B] dark:text-[#A1A1AA]">
                      {ETIQUETAS_SECTOR[sector]}
                    </td>
                    <td className="px-4 py-2 text-[#52525B] dark:text-[#A1A1AA]">
                      {ETIQUETAS_VARIANTE[variante]}
                    </td>
                    <td className="px-4 py-2">
                      <span className="inline-flex items-center gap-2 text-[#52525B] dark:text-[#A1A1AA]">
                        <span
                          className="w-2.5 h-2.5 rounded-xs border border-black/15 dark:border-white/20 shrink-0"
                          style={{ backgroundColor: ov?.acentoPersonalizado || paleta.acento }}
                        />
                        {paleta.nombre}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      {confirmando ? (
                        <div className="flex items-center justify-end gap-1.5 text-xs">
                          <span className="text-red-700 dark:text-red-300 font-medium">¿Borrar?</span>
                          <button
                            type="button"
                            onClick={() => {
                              onEliminar(s.id);
                              setConfirmarBorrarId(null);
                            }}
                            className="px-2 h-[28px] rounded bg-red-700 text-white font-medium cursor-pointer"
                          >
                            Sí
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmarBorrarId(null)}
                            className="px-2 h-[28px] rounded studio-btn-secondary font-medium cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onAbrirWebSola(s.slug)}
                            title="Abrir web"
                            className="w-[30px] h-[30px] inline-flex items-center justify-center rounded-md text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] hover:text-[#111315] dark:hover:text-[#F4F5F7] cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => copiarUrlSitio(s)}
                            title="Copiar URL"
                            className="w-[30px] h-[30px] inline-flex items-center justify-center rounded-md text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] hover:text-[#111315] dark:hover:text-[#F4F5F7] cursor-pointer"
                          >
                            {copiadoId === s.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Link2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onAbrirEstudio(s.id)}
                            className="px-2.5 h-[30px] rounded-md studio-btn-primary text-[12px] font-medium cursor-pointer"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicar(s.id)}
                            aria-label={`Duplicar ${nombre}`}
                            title="Duplicar"
                            className="w-[30px] h-[30px] inline-flex items-center justify-center rounded-md text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => descargarSitioZip(s)}
                            aria-label={`Descargar ZIP de ${nombre}`}
                            title="Descargar ZIP"
                            className="w-[30px] h-[30px] inline-flex items-center justify-center rounded-md text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmarBorrarId(s.id)}
                            aria-label={`Borrar ${nombre}`}
                            title="Borrar"
                            className="w-[30px] h-[30px] inline-flex items-center justify-center rounded-md text-[#71717A] dark:text-[#848894] hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
