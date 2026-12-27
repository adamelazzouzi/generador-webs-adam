import { useEffect, useRef, useState } from 'react';
import { Cpu, FolderKanban, Plus, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { Cliente, ClienteOverride, ClientesBundle } from './types';
import { fusionarLotesEnNavegador, type PaginaPreview } from './lib/motorBridge';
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
import { ProyectosView } from './components/ProyectosView';
import { GenerarView } from './components/GenerarView';
import { EstudioView } from './components/EstudioView';
import { MotorView } from './components/MotorView';
import { SitioAutonomoView } from './components/SitioAutonomoView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

type VistaId = 'proyectos' | 'generar' | 'estudio' | 'motor';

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

export function App() {
  const [vista, setVista] = useState<VistaId>('proyectos');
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

  // Al cambiar de vista, volver arriba para empezar cada pantalla desde su inicio
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [vista]);

  const sitioActivo =
    bundle.clientes.find((c) => c.id === sitioActivoId) || bundle.clientes[0] || null;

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
    { id: 'proyectos', label: 'Proyectos', Icono: FolderKanban },
    { id: 'generar', label: 'Generar', Icono: Sparkles },
    { id: 'estudio', label: 'Estudio', Icono: SlidersHorizontal },
    { id: 'motor', label: 'Motor', Icono: Cpu },
  ];

  // Modo autónomo: muestra únicamente la web generada a pantalla completa en /{slug}
  if (rutaAutonoma) {
    if (!cargado) {
      return <div className="min-h-dvh bg-white" />;
    }
    const sitioRuta =
      bundle.clientes.find((c) => c.slug.toLowerCase() === rutaAutonoma.slug.toLowerCase()) || null;
    return (
      <SitioAutonomoView
        slug={rutaAutonoma.slug}
        pagina={rutaAutonoma.pagina}
        sitio={sitioRuta}
        override={sitioRuta ? overridesMap[sitioRuta.id] : undefined}
        urlBase={urlBase}
        onCambiarPagina={(pagina) => setRutaAutonoma({ ...rutaAutonoma, pagina })}
        onVolverAlGenerador={volverAlGenerador}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col overflow-x-clip">
      {/* Top Bar de 3 zonas */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1600px] mx-auto px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 md:gap-8">
          <button
            type="button"
            onClick={() => setVista('proyectos')}
            className="flex flex-col items-start leading-tight text-left whitespace-nowrap shrink-0"
          >
            <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900">
              Web Generator
            </span>
            <span className="text-[10px] sm:text-[11px] font-medium text-slate-500">
              Desarrollado por Adam
            </span>
          </button>

          <nav
            className="hidden md:flex items-center gap-6 lg:gap-8"
            aria-label="Navegación principal"
          >
            {navItems.map((item) => {
              const activo = vista === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={activo ? 'page' : undefined}
                  onClick={() => setVista(item.id)}
                  className={`text-sm whitespace-nowrap transition-colors py-1 border-b-2 ${
                    activo
                      ? 'border-blue-700 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-500 hover:text-slate-900 font-medium'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            {/* En móvil, oculta "Nueva web" cuando ya estás en Generar para evitar redundancia */}
            <button
              type="button"
              onClick={() => setVista('generar')}
              className={`${
                vista === 'generar' ? 'hidden md:inline-flex' : 'inline-flex'
              } items-center gap-1.5 px-3 sm:px-3.5 min-h-[38px] rounded-md bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0`}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="min-[380px]:inline hidden">Nueva web</span>
              <span className="min-[380px]:hidden">Nueva</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full min-w-0 max-w-[1600px] mx-auto px-3.5 sm:px-6 py-4 sm:py-6 lg:py-8 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-8">
        {!cargado ? (
          <div className="py-16 text-center text-sm text-slate-500">Cargando biblioteca...</div>
        ) : null}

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
          />
        )}

        {cargado && vista === 'estudio' && !sitioActivo && (
          <div className="bg-white border border-dashed border-slate-300 rounded-lg py-16 px-4 text-center">
            <p className="text-base font-semibold text-slate-900">Todavía no hay sitios en tu biblioteca</p>
            <button
              type="button"
              onClick={() => setVista('generar')}
              className="mt-4 px-4 min-h-[44px] rounded-md bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium"
            >
              Crear primera web
            </button>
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
          />
        )}
      </main>

      {/* Navegación inferior fija en móviles y tablets verticales */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4">
          {navItems.map(({ id, label, Icono }) => {
            const activo = vista === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={activo ? 'page' : undefined}
                onClick={() => setVista(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[58px] px-1 text-[11px] transition-colors ${
                  activo ? 'text-blue-700 font-semibold' : 'text-slate-500 active:text-slate-900 font-medium'
                }`}
              >
                {activo && (
                  <span className="absolute top-0 inset-x-5 h-0.5 bg-blue-700 rounded-b-full" />
                )}
                <Icono className={`w-5 h-5 ${activo ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                <span className="truncate max-w-full">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
      <OfflineIndicator />
    </div>
  );
}

export default App;
