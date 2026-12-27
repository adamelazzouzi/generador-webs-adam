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

  // En móvil siempre mostramos tarjetas cómodas; la tabla ancha solo tiene sentido en tablet/PC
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
      setErrorBackup(err instanceof Error ? err.message : 'No se pudo leer el backup.');
    }
  }

  if (sitios.length === 0) {
    return (
      <div className="space-y-5 sm:space-y-6 min-w-0">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Proyectos</h1>
          <p className="text-sm text-slate-500 mt-1">
            Tu biblioteca está vacía y lista para empezar desde cero.
          </p>
        </div>

        <div className="bg-white border border-dashed border-slate-300 rounded-lg py-16 px-6 text-center">
          <p className="text-base font-semibold text-slate-900">Todavía no has creado ninguna web</p>
          <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
            Genera tu primer sitio estático desde un formulario rápido, notas en texto, un lote CSV o restaura una copia de seguridad.
          </p>
          {errorBackup && (
            <p className="mt-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2 max-w-md mx-auto">
              {errorBackup}
            </p>
          )}
          <div className="mt-6 flex flex-col sm:flex-row justify-center gap-2.5">
            <button
              type="button"
              onClick={onIrAGenerar}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-md bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4 shrink-0" />
              Crear primera web
            </button>
            <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer">
              <Upload className="w-4 h-4 shrink-0" />
              Restaurar backup (.json)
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
    <div className="space-y-5 sm:space-y-6 min-w-0">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Proyectos</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gestiona, personaliza y exporta sitios web estáticos desde una sola biblioteca.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-0 border border-slate-200 bg-white rounded-lg p-3 sm:px-0 sm:py-2.5 sm:divide-x divide-slate-200 shrink-0 w-full lg:w-auto">
          <div className="sm:px-4">
            <span className="text-slate-500 block text-xs">Sitios</span>
            <span className="font-semibold text-slate-900 tabular-nums">{sitios.length}</span>
          </div>
          <div className="sm:px-4">
            <span className="text-slate-500 block text-xs">Sectores</span>
            <span className="font-semibold text-slate-900 tabular-nums">{sectoresActivos}</span>
          </div>
          <div className="sm:px-4">
            <span className="text-slate-500 block text-xs">Editados</span>
            <span className="font-semibold text-slate-900 tabular-nums">{personalizados}</span>
          </div>
          <div className="sm:px-4">
            <span className="text-slate-500 block text-xs">Mostrando</span>
            <span className="font-semibold text-blue-700 tabular-nums">{filtrados.length}</span>
          </div>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 sm:p-3.5 space-y-2.5 lg:space-y-0 lg:flex lg:flex-row lg:gap-3 lg:items-center">
        <div className="flex items-center gap-2 lg:flex-1 lg:min-w-[220px]">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar nombre, ciudad o actividad..."
              aria-label="Buscar sitios"
              className="w-full min-h-[42px] sm:min-h-0 pl-9 pr-9 py-2 text-sm rounded-md border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-wrap items-center gap-2">
          <select
            value={sectorFiltro}
            onChange={(e) => setSectorFiltro(e.target.value as 'todos' | SectorId)}
            aria-label="Filtrar por sector"
            className="w-full lg:w-auto min-w-0 min-h-[40px] sm:min-h-0 text-xs sm:text-sm rounded-md border border-slate-200 bg-white px-2.5 py-2 text-slate-700"
          >
            <option value="todos">Todos los sectores</option>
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
            className="w-full lg:w-auto min-w-0 min-h-[40px] sm:min-h-0 text-xs sm:text-sm rounded-md border border-slate-200 bg-white px-2.5 py-2 text-slate-700"
          >
            <option value="todas">Todos los lotes</option>
            {campanas.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={varianteFiltro}
            onChange={(e) => setVarianteFiltro(e.target.value as 'todas' | VarianteId)}
            aria-label="Filtrar por layout"
            className="w-full lg:w-auto min-w-0 min-h-[40px] sm:min-h-0 text-xs sm:text-sm rounded-md border border-slate-200 bg-white px-2.5 py-2 text-slate-700"
          >
            <option value="todas">Todos los layouts</option>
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
            className="w-full lg:w-auto min-w-0 min-h-[40px] sm:min-h-0 text-xs sm:text-sm rounded-md border border-slate-200 bg-white px-2.5 py-2 text-slate-700"
          >
            <option value="todas">Todas las paletas</option>
            {Object.values(PALETAS).map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>

          {/* Selector Cuadrícula / Tabla solo visible en tablet y escritorio */}
          {!esMovil && (
            <div className="hidden sm:flex items-center border border-slate-200 rounded-md overflow-hidden bg-slate-50 shrink-0">
              <button
                type="button"
                onClick={() => setVista('grid')}
                aria-label="Vista en cuadrícula"
                className={`p-2 transition-colors ${vista === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setVista('tabla')}
                aria-label="Vista en tabla"
                className={`p-2 transition-colors ${vista === 'tabla' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={limpiarFiltros}
            className="text-xs font-medium text-blue-700 hover:underline self-start lg:self-auto shrink-0 py-1"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Estado vacío */}
      {filtrados.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-lg py-14 px-6 text-center">
          <p className="text-base font-semibold text-slate-900">No hay sitios que coincidan con tu búsqueda</p>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Ajusta los filtros o genera un sitio nuevo en segundos desde un formulario, texto rápido o CSV.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2">
            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className="w-full sm:w-auto px-4 min-h-[42px] rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium"
              >
                Ver todos los sitios
              </button>
            )}
            <button
              type="button"
              onClick={onIrAGenerar}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 min-h-[42px] rounded-md bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Crear nueva web
            </button>
          </div>
        </div>
      ) : vistaEfectiva === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5 sm:gap-4">
          {filtrados.map((s) => {
            const ov = overridesMap[s.id];
            const nombre = ov?.nombre || s.identidad.nombre;
            const municipio = ov?.municipio || s.ubicacion.municipio;
            const provincia = ov?.provincia || s.ubicacion.provincia;
            const categoria = ov?.categoria || s.identidad.categoria;
            const paleta = PALETAS[ov?.paletaId || s.tema.paletaId] || PALETAS['acero-azul'];
            const variante = (ov?.variante || s.tema.variante || 'editorial') as VarianteId;
            const confirmando = confirmarBorrarId === s.id;

            return (
              <article
                key={s.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onAbrirEstudio(s.id)}
                  aria-label={`Abrir ${nombre} en Estudio`}
                  className="relative h-36 bg-slate-100 overflow-hidden block w-full text-left"
                >
                  <img
                    src={obtenerMiniatura(s)}
                    alt={nombre}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute bottom-2.5 right-2.5 w-6 h-6 rounded border border-white/80 shadow-xs"
                    style={{ backgroundColor: ov?.acentoPersonalizado || paleta.acento }}
                    title={paleta.nombre}
                  />
                </button>

                <div className="p-4 flex-1 flex flex-col gap-3">
                  <div className="min-w-0">
                    <h2 className="font-semibold text-slate-900 truncate">{nombre}</h2>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {categoria} · {municipio}, {provincia}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs border-t border-slate-100 pt-2.5">
                    <span className="font-mono text-slate-600 truncate">/{s.slug}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => copiarUrlSitio(s)}
                        aria-label={`Copiar enlace de ${nombre}`}
                        title={`Copiar ${urlPublicaSitio(urlBase, s.slug)}`}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                      >
                        {copiadoId === s.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Link2 className="w-3.5 h-3.5" />
                        )}
                        <span>{copiadoId === s.id ? 'Copiado' : 'URL'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAbrirWebSola(s.slug)}
                        aria-label={`Abrir ${nombre} en pantalla completa`}
                        title="Ver web sola"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-blue-700 hover:bg-blue-50"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Ver</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 -mt-1.5">
                    <span>{ETIQUETAS_VARIANTE[variante]}</span>
                    <span className="truncate max-w-[140px]">{paleta.nombre}</span>
                  </div>

                  {confirmando ? (
                    <div className="flex items-center justify-between gap-2 pt-1 mt-auto rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs">
                      <span className="font-medium text-red-800">¿Eliminar este sitio?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onEliminar(s.id);
                            setConfirmarBorrarId(null);
                          }}
                          className="px-2.5 py-1.5 rounded bg-red-700 text-white font-semibold"
                        >
                          Sí
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmarBorrarId(null)}
                          className="px-2.5 py-1.5 rounded border border-red-200 bg-white text-red-800 font-medium"
                        >
                          No
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 pt-1 mt-auto">
                      <button
                        type="button"
                        onClick={() => onAbrirEstudio(s.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 min-h-[42px] sm:min-h-0 sm:py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                        <span className="sm:hidden">Editar web</span>
                        <span className="hidden sm:inline">Abrir en Estudio</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicar(s.id)}
                        aria-label={`Duplicar ${nombre}`}
                        title="Duplicar sitio"
                        className="min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 sm:p-2 flex items-center justify-center rounded-md border border-slate-200 hover:bg-slate-50 text-slate-600"
                      >
                        <Copy className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => descargarSitioZip(s)}
                        disabled={descargandoId === s.id}
                        aria-label={`Descargar ZIP de ${nombre}`}
                        title="Descargar ZIP"
                        className="min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 sm:p-2 flex items-center justify-center rounded-md border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-50"
                      >
                        <Download className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmarBorrarId(s.id)}
                        aria-label={`Eliminar ${nombre}`}
                        title="Eliminar sitio"
                        className="min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 sm:p-2 flex items-center justify-center rounded-md border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-500"
                      >
                        <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4 font-semibold">Sitio</th>
                <th className="py-3 px-4 font-semibold">Ubicación</th>
                <th className="py-3 px-4 font-semibold">Sector</th>
                <th className="py-3 px-4 font-semibold">Layout</th>
                <th className="py-3 px-4 font-semibold">Paleta</th>
                <th className="py-3 px-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtrados.map((s) => {
                const ov = overridesMap[s.id];
                const nombre = ov?.nombre || s.identidad.nombre;
                const municipio = ov?.municipio || s.ubicacion.municipio;
                const sector = (s.identidad.sector || 'talleres') as SectorId;
                const paleta = PALETAS[ov?.paletaId || s.tema.paletaId] || PALETAS['acero-azul'];
                const variante = (ov?.variante || s.tema.variante || 'editorial') as VarianteId;
                const confirmando = confirmarBorrarId === s.id;

                return (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{nombre}</div>
                      <div className="text-xs text-slate-500 font-mono">{s.slug}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{municipio}</td>
                    <td className="py-3 px-4 text-slate-600">{ETIQUETAS_SECTOR[sector]}</td>
                    <td className="py-3 px-4 text-slate-600">{ETIQUETAS_VARIANTE[variante]}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-2 text-slate-600">
                        <span
                          className="w-3 h-3 rounded-sm border border-black/10 shrink-0"
                          style={{ backgroundColor: ov?.acentoPersonalizado || paleta.acento }}
                        />
                        {paleta.nombre}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {confirmando ? (
                        <div className="flex items-center justify-end gap-1.5 text-xs">
                          <span className="text-red-700 font-medium">¿Borrar?</span>
                          <button
                            type="button"
                            onClick={() => {
                              onEliminar(s.id);
                              setConfirmarBorrarId(null);
                            }}
                            className="px-2 py-1 rounded bg-red-700 text-white font-semibold"
                          >
                            Sí
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmarBorrarId(null)}
                            className="px-2 py-1 rounded border border-slate-200 bg-white text-slate-700"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onAbrirWebSola(s.slug)}
                            title="Ver web sola"
                            className="p-1.5 rounded-md border border-slate-200 hover:bg-blue-50 hover:text-blue-700 text-slate-600"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => copiarUrlSitio(s)}
                            title="Copiar URL pública"
                            className="p-1.5 rounded-md border border-slate-200 hover:bg-white text-slate-600"
                          >
                            {copiadoId === s.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                            ) : (
                              <Link2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onAbrirEstudio(s.id)}
                            className="px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
                          >
                            Estudio
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicar(s.id)}
                            aria-label={`Duplicar ${nombre}`}
                            title="Duplicar"
                            className="p-1.5 rounded-md border border-slate-200 hover:bg-white text-slate-600"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => descargarSitioZip(s)}
                            aria-label={`Descargar ZIP de ${nombre}`}
                            title="Descargar ZIP"
                            className="p-1.5 rounded-md border border-slate-200 hover:bg-white text-slate-600"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmarBorrarId(s.id)}
                            aria-label={`Eliminar ${nombre}`}
                            title="Eliminar"
                            className="p-1.5 rounded-md border border-slate-200 hover:bg-red-50 hover:text-red-700 text-slate-500"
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
