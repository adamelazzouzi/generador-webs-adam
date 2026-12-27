import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  FolderKanban,
  LayoutGrid,
  Moon,
  Plus,
  PlusSquare,
  Settings2,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type {
  Cliente,
  ClienteOverride,
  ClientesBundle,
  DensidadId,
  EstiloBordeId,
  PaletaId,
  TexturaFondoId,
  TipografiaId,
  VarianteId,
} from './types';
import { EJEMPLOS_DEMO, buscarEjemploPorSlug } from './data/ejemplosDemo';
import { fusionarLotesEnNavegador, type PaginaPreview } from './lib/motorBridge';
import {
  DENSIDADES,
  ESTILOS_BORDE,
  PALETAS,
  TEXTURAS_FONDO,
  TIPOGRAFIAS,
} from './lib/tema';
import {
  cargarEstadoInicial,
  eliminarOverrideSitio,
  guardarOverrideSitio,
  guardarValor,
  reemplazarOverridesTodos,
  type BackupCompleto,
} from './lib/almacen';
import {
  URL_BASE_DEFECTO,
  construirPathnameSitio,
  parsearRutaSitio,
  resolverSlugUnico,
  type RutaSitioResuelta,
} from './lib/rutasPublicas';
import { useAppTheme } from './lib/useAppTheme';
import { EjemplosView } from './components/EjemplosView';
import { ProyectosView } from './components/ProyectosView';
import { GenerarView } from './components/GenerarView';
import { EstudioView } from './components/EstudioView';
import { MotorView } from './components/MotorView';
import { SitioAutonomoView } from './components/SitioAutonomoView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MobileInstallWelcome } from './components/MobileInstallWelcome';
import { OnboardingTutorial } from './components/OnboardingTutorial';

type VistaId = 'ejemplos' | 'proyectos' | 'generar' | 'estudio' | 'motor';

const BUNDLE_VACIO: ClientesBundle = {
  generadoEn: '',
  resumen: {
    filasEntrada: 0,
    totalUnicos: 0,
    duplicadosOmitidos: 0,
    moviles: 0,
    fijos: 0,
    municipiosFallback: 0,
    nombresLimpiados: 0,
  },
  clientes: [],
};

const LABELS_VISTA: Record<VistaId, string> = {
  ejemplos: 'Ejemplos',
  proyectos: 'Proyectos',
  generar: 'Crear',
  estudio: 'Estudio',
  motor: 'Ajustes',
};

export function App() {
  const { isDark, toggleTheme } = useAppTheme();
  const [vista, setVista] = useState<VistaId>('ejemplos');
  const [rutaAutonoma, setRutaAutonoma] = useState<RutaSitioResuelta | null>(() =>
    typeof window !== 'undefined' ? parsearRutaSitio(window.location.pathname) : null,
  );
  const [cargado, setCargado] = useState(false);
  const [motorAlmacen, setMotorAlmacen] = useState<'indexeddb' | 'localstorage'>('indexeddb');
  const [bundle, setBundle] = useState<ClientesBundle>(BUNDLE_VACIO);
  const [overridesMap, setOverridesMap] = useState<Record<string, ClienteOverride>>({});
  const urlBase = URL_BASE_DEFECTO;
  const [ultimoBackup, setUltimoBackup] = useState<string>('');
  const [sitioActivoId, setSitioActivoId] = useState<string>('');
  const [tutorialAbierto, setTutorialAbierto] = useState(false);
  const [bienvenidaForzada, setBienvenidaForzada] = useState(false);
  const hydratedRef = useRef(false);
  const overrideTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    function sincronizarRuta() {
      setRutaAutonoma(parsearRutaSitio(window.location.pathname));
    }
    window.addEventListener('popstate', sincronizarRuta);
    return () => window.removeEventListener('popstate', sincronizarRuta);
  }, []);

  useEffect(() => {
    let cancelado = false;
    cargarEstadoInicial(BUNDLE_VACIO, URL_BASE_DEFECTO).then((estado) => {
      if (cancelado) return;
      setMotorAlmacen(estado.motor);
      setBundle(estado.bundle);
      setOverridesMap(estado.overridesMap);
      setUltimoBackup(estado.ultimoBackup);
      setSitioActivoId(estado.bundle.clientes[0]?.id || '');
      hydratedRef.current = true;
      setCargado(true);
    });
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    const t = window.setTimeout(() => {
      void guardarValor('bundle', bundle, motorAlmacen);
    }, 180);
    return () => window.clearTimeout(t);
  }, [bundle, motorAlmacen]);

  useEffect(() => {
    const timers = overrideTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    void guardarValor('ultimoBackup', ultimoBackup, motorAlmacen);
  }, [ultimoBackup, motorAlmacen]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [vista]);

  const sitioActivo =
    bundle.clientes.find((c) => c.id === sitioActivoId) || bundle.clientes[0] || null;
  const nombreSitioActivo = sitioActivo
    ? overridesMap[sitioActivo.id]?.nombre || sitioActivo.identidad.nombre
    : '';

  function abrirEnEstudio(id: string) {
    setSitioActivoId(id);
    setVista('estudio');
  }

  function abrirWebSola(slug: string, pagina: PaginaPreview = 'inicio') {
    const path = construirPathnameSitio(slug, pagina);
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    setRutaAutonoma({ slug, pagina });
  }

  function volverAlGenerador() {
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
    setRutaAutonoma(null);
  }

  function crearSitio(sitio: Cliente) {
    const slugUnico = resolverSlugUnico(sitio.slug || sitio.identidad.nombre, bundle.clientes);
    const sitioFinal: Cliente = { ...sitio, slug: slugUnico };
    setBundle((prev) => ({
      ...prev,
      generadoEn: new Date().toISOString(),
      clientes: [sitioFinal, ...prev.clientes],
      resumen: {
        ...prev.resumen,
        totalUnicos: prev.clientes.length + 1,
      },
    }));
    setSitioActivoId(sitioFinal.id);
    setVista('estudio');
  }

  function clonarEjemploYEditar(origen: Cliente) {
    const sufijo = Math.random().toString(16).slice(2, 6);
    const slugUnico = resolverSlugUnico(`${origen.slug}-edit`, bundle.clientes);
    const copia: Cliente = {
      ...origen,
      id: `web-${sufijo}`,
      slug: slugUnico,
    };
    crearSitio(copia);
  }

  function crearSitioAleatorio() {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const base = pick(EJEMPLOS_DEMO).sitio;
    const variantes: VarianteId[] = ['editorial', 'taller-directo', 'bento-tecnico', 'impacto-split'];
    const paletaId = pick(Object.keys(PALETAS) as PaletaId[]);
    const tipografiaId = pick(Object.keys(TIPOGRAFIAS) as TipografiaId[]);
    const estiloBorde = pick(Object.keys(ESTILOS_BORDE) as EstiloBordeId[]);
    const texturaFondo = pick(Object.keys(TEXTURAS_FONDO) as TexturaFondoId[]);
    const densidad = pick(Object.keys(DENSIDADES) as DensidadId[]);
    const variante = pick(variantes);
    const sufijo = Math.random().toString(16).slice(2, 6);

    const nuevo: Cliente = {
      ...base,
      id: `web-${sufijo}`,
      slug: resolverSlugUnico(`${base.slug}-mix-${sufijo.slice(0, 3)}`, bundle.clientes),
      tema: {
        ...base.tema,
        paletaId,
        variante,
        tipografiaId,
        estiloBorde,
        texturaFondo,
        densidad,
      },
    };
    crearSitio(nuevo);
  }

  function actualizarSlugSitio(id: string, nuevoSlugRaw: string): string {
    const slugUnico = resolverSlugUnico(nuevoSlugRaw, bundle.clientes, id);
    setBundle((prev) => ({
      ...prev,
      generadoEn: new Date().toISOString(),
      clientes: prev.clientes.map((c) => (c.id === id ? { ...c, slug: slugUnico } : c)),
    }));
    return slugUnico;
  }

  function duplicarSitio(id: string) {
    const origen = bundle.clientes.find((c) => c.id === id);
    if (!origen) return;
    const sufijo = Math.random().toString(16).slice(2, 6);
    const copia: Cliente = {
      ...origen,
      id: `web-${sufijo}`,
      slug: `${origen.slug}-copia-${sufijo.slice(0, 3)}`,
      identidad: {
        ...origen.identidad,
        nombre: `${origen.identidad.nombre} (Copia)`,
      },
    };
    const ovOrigen = overridesMap[id];
    setBundle((prev) => ({
      ...prev,
      generadoEn: new Date().toISOString(),
      clientes: [copia, ...prev.clientes],
      resumen: { ...prev.resumen, totalUnicos: prev.clientes.length + 1 },
    }));
    if (ovOrigen) {
      const copiaOv: ClienteOverride = {
        ...ovOrigen,
        nombre: `${ovOrigen.nombre || origen.identidad.nombre} (Copia)`,
      };
      setOverridesMap((prev) => {
        const nextMap = { ...prev, [copia.id]: copiaOv };
        void guardarOverrideSitio(copia.id, copiaOv, motorAlmacen, nextMap);
        return nextMap;
      });
    }
  }

  function eliminarSitio(id: string) {
    const pending = overrideTimersRef.current.get(id);
    if (pending !== undefined) {
      window.clearTimeout(pending);
      overrideTimersRef.current.delete(id);
    }
    setBundle((prev) => {
      const restantes = prev.clientes.filter((c) => c.id !== id);
      return {
        ...prev,
        generadoEn: new Date().toISOString(),
        clientes: restantes,
        resumen: { ...prev.resumen, totalUnicos: restantes.length },
      };
    });
    setOverridesMap((prev) => {
      const copia = { ...prev };
      delete copia[id];
      void eliminarOverrideSitio(id, motorAlmacen, copia);
      return copia;
    });
    if (sitioActivoId === id) {
      const siguiente = bundle.clientes.find((c) => c.id !== id);
      setSitioActivoId(siguiente?.id || '');
    }
  }

  function reemplazarLote(nuevo: ClientesBundle) {
    setBundle(nuevo);
    setSitioActivoId(nuevo.clientes[0]?.id || '');
  }

  function fusionarLote(nuevo: ClientesBundle) {
    const res = fusionarLotesEnNavegador(bundle, nuevo);
    setBundle(res.bundle);
    if (!sitioActivoId && res.bundle.clientes[0]) {
      setSitioActivoId(res.bundle.clientes[0].id);
    }
    return { anadidos: res.anadidos, duplicadosSaltados: res.duplicadosSaltados };
  }

  function actualizarOverride(id: string, next: ClienteOverride) {
    setOverridesMap((prev) => {
      const nextMap = { ...prev, [id]: next };
      const previo = overrideTimersRef.current.get(id);
      if (previo !== undefined) {
        window.clearTimeout(previo);
      }
      const timer = window.setTimeout(() => {
        overrideTimersRef.current.delete(id);
        void guardarOverrideSitio(id, next, motorAlmacen, nextMap);
      }, 220);
      overrideTimersRef.current.set(id, timer);
      return nextMap;
    });
  }

  function restablecerOverride(id: string) {
    const pending = overrideTimersRef.current.get(id);
    if (pending !== undefined) {
      window.clearTimeout(pending);
      overrideTimersRef.current.delete(id);
    }
    setOverridesMap((prev) => {
      const copia = { ...prev };
      delete copia[id];
      void eliminarOverrideSitio(id, motorAlmacen, copia);
      return copia;
    });
  }

  function restaurarBackup(backup: BackupCompleto) {
    overrideTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    overrideTimersRef.current.clear();
    setBundle(backup.bundle);
    setOverridesMap(backup.overridesMap);
    void reemplazarOverridesTodos(backup.overridesMap, motorAlmacen);
    setSitioActivoId(backup.bundle.clientes[0]?.id || '');
    setVista('proyectos');
  }

  function registrarBackupExportado(fechaIso: string) {
    setUltimoBackup(fechaIso);
  }

  const navItems: Array<{ id: VistaId; label: string; Icono: typeof FolderKanban }> = [
    { id: 'ejemplos', label: 'Ejemplos', Icono: LayoutGrid },
    { id: 'proyectos', label: 'Proyectos', Icono: FolderKanban },
    { id: 'generar', label: 'Crear', Icono: PlusSquare },
    { id: 'estudio', label: 'Estudio', Icono: SlidersHorizontal },
    { id: 'motor', label: 'Ajustes', Icono: Settings2 },
  ];

  // Modo autónomo: muestra únicamente la web generada a pantalla completa en /{slug}
  // Resuelve primero en proyectos guardados y si no existe busca en los 10 ejemplos integrados.
  if (rutaAutonoma) {
    if (!cargado) {
      return <div className="min-h-dvh bg-[#FAFAFA] dark:bg-[#0D0E10]" />;
    }
    const sitioGuardado =
      bundle.clientes.find((c) => c.slug.toLowerCase() === rutaAutonoma.slug.toLowerCase()) || null;
    const sitioRuta = sitioGuardado || buscarEjemploPorSlug(rutaAutonoma.slug);
    return (
      <SitioAutonomoView
        slug={rutaAutonoma.slug}
        pagina={rutaAutonoma.pagina}
        sitio={sitioRuta}
        override={sitioGuardado ? overridesMap[sitioGuardado.id] : undefined}
        urlBase={urlBase}
        onCambiarPagina={(pagina) => setRutaAutonoma({ ...rutaAutonoma, pagina })}
        onVolverAlGenerador={volverAlGenerador}
      />
    );
  }

  const esEstudioConSitio = cargado && vista === 'estudio' && Boolean(sitioActivo);

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0D0E10] text-[#111315] dark:text-[#F4F5F7] flex overflow-x-clip">
      {/* Barra lateral fija en tablet horizontal y escritorio */}
      <aside
        aria-label="Navegación lateral"
        className="hidden md:flex md:flex-col md:w-[208px] lg:w-[228px] shrink-0 border-r border-[#E4E4E7] dark:border-[#26282D] bg-[#FFFFFF] dark:bg-[#141518] sticky top-0 h-dvh select-none"
      >
        <div className="h-[52px] px-4 flex items-center gap-2 border-b border-[#E4E4E7] dark:border-[#26282D]">
          <button
            type="button"
            onClick={() => setVista('ejemplos')}
            className="inline-flex items-center gap-2 text-[15px] font-bold tracking-tight text-[#111315] dark:text-[#F4F5F7] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img src="/pwa-192x192.png" alt="" width={22} height={22} className="w-[22px] h-[22px] rounded-[5px] shrink-0" />
            <span>WebGen</span>
          </button>
          <span className="text-[11px] font-medium text-[#71717A] dark:text-[#848894] whitespace-nowrap shrink-0">
            Beta
          </span>
        </div>

        <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto" aria-label="Navegación principal">
          {navItems.map(({ id, label, Icono }) => {
            const activo = vista === id;
            const contador =
              id === 'ejemplos'
                ? EJEMPLOS_DEMO.length
                : id === 'proyectos' && bundle.clientes.length > 0
                  ? bundle.clientes.length
                  : null;
            return (
              <button
                key={id}
                type="button"
                aria-current={activo ? 'page' : undefined}
                onClick={() => setVista(id)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 h-[36px] rounded-md text-[13px] whitespace-nowrap transition-colors cursor-pointer ${
                  activo
                    ? 'bg-[#F4F4F5] dark:bg-[#1C1E22] text-[#111315] dark:text-[#F4F5F7] font-semibold'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111315] dark:hover:text-[#F4F5F7] hover:bg-[#F4F4F5]/70 dark:hover:bg-[#1C1E22]/60 font-medium'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <Icono
                    className={`w-4 h-4 shrink-0 ${
                      activo ? 'text-[#111315] dark:text-[#F4F5F7]' : 'text-[#71717A] dark:text-[#848894]'
                    }`}
                  />
                  <span className="truncate">{label}</span>
                </span>
                {contador !== null && (
                  <span className="text-[11px] font-mono tabular-nums text-[#71717A] dark:text-[#848894] shrink-0">
                    {contador}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-2.5 py-3 border-t border-[#E4E4E7] dark:border-[#26282D] space-y-1">
          <button
            type="button"
            onClick={() => setTutorialAbierto(true)}
            className="w-full flex items-center gap-2.5 px-2.5 h-[34px] rounded-md text-[13px] font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111315] dark:hover:text-[#F4F5F7] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">Guía rápida</span>
          </button>
          <PWAInstallButton variant="sidebar" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="w-full flex items-center gap-2.5 px-2.5 h-[34px] rounded-md text-[13px] font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111315] dark:hover:text-[#F4F5F7] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 shrink-0" /> : <Moon className="w-4 h-4 shrink-0" />}
            <span className="truncate">{isDark ? 'Modo claro' : 'Modo oscuro'}</span>
          </button>
        </div>
      </aside>

      {/* Columna principal */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Barra superior contextual (52px) */}
        <header className="sticky top-0 z-30 h-[52px] bg-[#FFFFFF]/95 dark:bg-[#141518]/95 backdrop-blur-sm border-b border-[#E4E4E7] dark:border-[#26282D] px-4 md:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setVista('ejemplos')}
              className="md:hidden inline-flex items-center gap-1.5 text-[15px] font-bold tracking-tight text-[#111315] dark:text-[#F4F5F7] whitespace-nowrap shrink-0"
            >
              <img src="/pwa-192x192.png" alt="" width={20} height={20} className="w-5 h-5 rounded-[4px] shrink-0" />
              <span>WebGen</span>
            </button>
            <span className="md:hidden text-[10.5px] font-medium text-[#71717A] dark:text-[#848894] whitespace-nowrap shrink-0">
              Beta
            </span>
            <span className="md:hidden text-[#D4D4D8] dark:text-[#34373E]" aria-hidden="true">/</span>
            <div className="flex items-center gap-1.5 text-[13px] min-w-0">
              <span
                className={
                  esEstudioConSitio
                    ? 'text-[#71717A] dark:text-[#848894] font-medium whitespace-nowrap shrink-0'
                    : 'text-[#111315] dark:text-[#F4F5F7] font-semibold whitespace-nowrap shrink-0'
                }
              >
                {LABELS_VISTA[vista]}
              </span>
              {esEstudioConSitio && nombreSitioActivo && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-[#A1A1AA] dark:text-[#71717A] shrink-0" />
                  <span className="font-semibold text-[#111315] dark:text-[#F4F5F7] truncate">
                    {nombreSitioActivo}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={isDark ? 'Modo claro' : 'Modo oscuro'}
              className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#E4E4E7] dark:border-[#26282D] bg-[#FFFFFF] dark:bg-[#1C1E22] text-[#52525B] dark:text-[#A1A1AA]"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {vista !== 'generar' && (
              <button
                type="button"
                onClick={() => setVista('generar')}
                className="inline-flex items-center gap-1.5 px-3 h-[34px] rounded-md studio-btn-primary text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden min-[380px]:inline">Nueva web</span>
                <span className="min-[380px]:hidden">Nueva</span>
              </button>
            )}
          </div>
        </header>

        <main
          className={
            esEstudioConSitio
              ? 'flex-1 w-full min-w-0 pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:pb-0'
              : 'flex-1 w-full min-w-0 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-10'
          }
        >
          {!cargado ? (
            <div className="py-20 text-center text-[13px] text-[#71717A] dark:text-[#848894]">
              Cargando WebGen Beta…
            </div>
          ) : null}

          {cargado && vista === 'ejemplos' && (
            <EjemplosView
              onAbrirWebSola={abrirWebSola}
              onEditarCopia={clonarEjemploYEditar}
              onIrAGenerar={() => setVista('generar')}
              onSorprendeme={crearSitioAleatorio}
              onAbrirTutorial={() => setTutorialAbierto(true)}
            />
          )}

          {cargado && vista === 'proyectos' && (
            <ProyectosView
              sitios={bundle.clientes}
              overridesMap={overridesMap}
              urlBase={urlBase}
              onAbrirEstudio={abrirEnEstudio}
              onAbrirWebSola={abrirWebSola}
              onDuplicar={duplicarSitio}
              onEliminar={eliminarSitio}
              onIrAGenerar={() => setVista('generar')}
              onRestaurarBackup={restaurarBackup}
            />
          )}

          {cargado && vista === 'generar' && (
            <GenerarView
              totalActual={bundle.clientes.length}
              urlBase={urlBase}
              onCrearSitio={crearSitio}
              onReemplazarLote={reemplazarLote}
              onFusionarLote={fusionarLote}
            />
          )}

          {cargado && vista === 'estudio' && sitioActivo && (
            <EstudioView
              sitios={bundle.clientes}
              sitioActivo={sitioActivo}
              overrideActual={overridesMap[sitioActivo.id]}
              urlBase={urlBase}
              onSeleccionarSitio={setSitioActivoId}
              onActualizarOverride={actualizarOverride}
              onActualizarSlug={actualizarSlugSitio}
              onAbrirWebSola={abrirWebSola}
              onRestablecerOverride={restablecerOverride}
              onVolverInicio={() => setVista('ejemplos')}
            />
          )}

          {cargado && vista === 'estudio' && !sitioActivo && (
            <div className="bg-[#FFFFFF] dark:bg-[#141518] border border-dashed border-[#D4D4D8] dark:border-[#34373E] rounded-lg py-16 px-6 text-center">
              <p className="text-[15px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                No tienes ningún sitio guardado todavía
              </p>
              <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1 max-w-md mx-auto">
                Crea uno nuevo, mezcla una combinación al azar o duplica cualquiera de los 10 ejemplos para empezar a editarlo.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setVista('generar')}
                  className="px-4 h-[38px] rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
                >
                  Crear primera web
                </button>
                <button
                  type="button"
                  onClick={() => setVista('ejemplos')}
                  className="px-4 h-[38px] rounded-md studio-btn-secondary text-[13px] font-medium cursor-pointer"
                >
                  Ver 10 ejemplos
                </button>
              </div>
            </div>
          )}

          {cargado && vista === 'motor' && (
            <MotorView
              bundle={bundle}
              overridesMap={overridesMap}
              urlBase={urlBase}
              motorAlmacen={motorAlmacen}
              ultimoBackup={ultimoBackup}
              onAbrirEstudio={abrirEnEstudio}
              onRestaurarBackup={restaurarBackup}
              onBackupExportado={registrarBackupExportado}
              onAbrirTutorial={() => setTutorialAbierto(true)}
              onAbrirBienvenidaMovil={() => setBienvenidaForzada(true)}
            />
          )}
        </main>
      </div>

      {/* Navegación inferior fija en móviles (5 accesos) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 dark:bg-[#141518]/95 backdrop-blur-sm border-t border-[#E4E4E7] dark:border-[#26282D] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          {navItems.map(({ id, label, Icono }) => {
            const activo = vista === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={activo ? 'page' : undefined}
                onClick={() => setVista(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[54px] px-0.5 text-[10.5px] transition-colors ${
                  activo
                    ? 'text-[#111315] dark:text-[#F4F5F7] font-semibold'
                    : 'text-[#71717A] dark:text-[#848894] font-medium'
                }`}
              >
                {activo && (
                  <span className="absolute top-0 inset-x-4 h-[2px] bg-[#111315] dark:bg-[#F4F5F7]" />
                )}
                <Icono className={`w-[18px] h-[18px] ${activo ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
                <span className="truncate max-w-full">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bienvenida animada de instalación en móvil (primera visita o desde Ajustes) */}
      {cargado && (
        <MobileInstallWelcome
          forzarAbierto={bienvenidaForzada}
          onCerrar={(iniciarTutorial) => {
            setBienvenidaForzada(false);
            if (iniciarTutorial) setTutorialAbierto(true);
          }}
        />
      )}

      {/* Tutorial interactivo paso a paso */}
      {cargado && (
        <OnboardingTutorial
          abierto={tutorialAbierto}
          onCambiarVista={(next) => setVista(next)}
          onCerrar={() => setTutorialAbierto(false)}
          onSorprendeme={crearSitioAleatorio}
          onIrACrear={() => setVista('generar')}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}

export default App;
