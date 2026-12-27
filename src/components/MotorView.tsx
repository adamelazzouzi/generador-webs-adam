import { useMemo, useState, type ChangeEvent } from 'react';
import { Check, ChevronDown, Database, Download, FileJson, Globe, Terminal, Upload } from 'lucide-react';
import {
  ETIQUETAS_VARIANTE,
  type Cliente,
  type ClienteOverride,
  type ClientesBundle,
  type VarianteId,
} from '../types';
import { PALETAS, TIPOGRAFIAS, auditarPaleta } from '../lib/tema';
import {
  crearSitioManualEnNavegador,
  generarZipDemosEnNavegador,
  generarZipPublicacionPages,
} from '../lib/motorBridge';
import {
  calcularTamanoAlmacen,
  construirBackupCompleto,
  formatearTamanoBytes,
  nombreArchivoBackup,
  parsearBackupCompleto,
  type BackupCompleto,
} from '../lib/almacen';
import { descargarArchivo, descargarBlob } from '../lib/htmlExport';
import { useViewport } from '../lib/useViewport';
import { DemoPreview } from './DemoPreview';

interface MotorViewProps {
  bundle: ClientesBundle;
  overridesMap: Record<string, ClienteOverride>;
  urlBase: string;
  motorAlmacen: 'indexeddb' | 'localstorage';
  ultimoBackup: string;
  onAbrirEstudio: (id: string) => void;
  onRestaurarBackup: (backup: BackupCompleto) => void;
  onBackupExportado: (fechaIso: string) => void;
}

const VARIANTES: Array<{ id: VarianteId; desc: string }> = [
  { id: 'editorial', desc: 'Titular editorial panorámico, foto enmarcada y retícula de revista.' },
  { id: 'taller-directo', desc: 'Hero dividido con tarjeta de datos flotante sobre la fotografía.' },
  { id: 'bento-tecnico', desc: 'Hero de alto contraste con retícula blueprint y bento oscuro destacado.' },
  { id: 'impacto-split', desc: 'Portada fotográfica a ancho completo con cinta de métricas inferior.' },
];

export function MotorView({
  bundle,
  overridesMap,
  urlBase,
  motorAlmacen,
  ultimoBackup,
  onAbrirEstudio,
  onRestaurarBackup,
  onBackupExportado,
}: MotorViewProps) {
  const { esMovil, esEscritorio } = useViewport();
  const [varianteMovil, setVarianteMovil] = useState<VarianteId>('editorial');
  const [generandoZip, setGenerandoZip] = useState(false);
  const [progreso, setProgreso] = useState('');
  const [backupPendiente, setBackupPendiente] = useState<BackupCompleto | null>(null);
  const [errorBackup, setErrorBackup] = useState('');

  const muestraGuardada = bundle.clientes[0];
  const muestra: Cliente = useMemo(
    () =>
      muestraGuardada ||
      crearSitioManualEnNavegador({
        nombre: 'Vista de ejemplo',
        sector: 'negocio',
        categoria: 'Estudio profesional',
        municipio: 'Madrid',
        provincia: 'Madrid',
        telefono: '+34 600 00 00 00',
        email: 'hola@ejemplo.es',
        horario: 'Lunes a viernes 09:00–18:00',
        paletaId: 'acero-azul',
        variante: 'editorial',
      }),
    [muestraGuardada],
  );
  const matriz = useMemo(
    () =>
      Object.values(PALETAS).map((paleta) => ({
        paleta,
        pares: auditarPaleta(paleta),
      })),
    [],
  );

  async function descargarLoteZip() {
    setGenerandoZip(true);
    setProgreso(`Compilando ${bundle.clientes.length} sitios...`);
    try {
      const blob = await generarZipDemosEnNavegador(bundle.clientes, overridesMap, urlBase);
      descargarBlob('web-generator-dist.zip', blob);
      setProgreso(`ZIP descargado con ${bundle.clientes.length} sitios.`);
    } catch (e) {
      setProgreso(e instanceof Error ? e.message : 'Error generando el archivo ZIP.');
    } finally {
      setGenerandoZip(false);
    }
  }

  async function descargarPaquetePublicPages() {
    setGenerandoZip(true);
    setProgreso(`Preparando public/<slug>/ para ${bundle.clientes.length} sitios...`);
    try {
      const blob = await generarZipPublicacionPages(bundle.clientes, overridesMap, urlBase);
      descargarBlob('public-cloudflare-pages.zip', blob);
      setProgreso(
        `Paquete public/ listo (${bundle.clientes.length} ${bundle.clientes.length === 1 ? 'web' : 'webs'}). Descomprime la carpeta public/ en tu repo y haz push a GitHub.`,
      );
    } catch (e) {
      setProgreso(e instanceof Error ? e.message : 'Error preparando el paquete public/.');
    } finally {
      setGenerandoZip(false);
    }
  }

  function descargarClientesJson() {
    descargarArchivo('clientes.json', JSON.stringify(bundle, null, 2), 'application/json;charset=utf-8');
  }

  const tamanoBytes = useMemo(
    () => calcularTamanoAlmacen(bundle, overridesMap),
    [bundle, overridesMap],
  );

  function exportarBackup() {
    setErrorBackup('');
    const backup = construirBackupCompleto({ bundle, overridesMap, urlBase });
    descargarArchivo(
      nombreArchivoBackup(),
      JSON.stringify(backup, null, 2),
      'application/json;charset=utf-8',
    );
    onBackupExportado(backup.exportadoEn);
    setProgreso(
      `Copia de seguridad descargada (${bundle.clientes.length} ${bundle.clientes.length === 1 ? 'sitio' : 'sitios'}, ajustes y fotos incluidos).`,
    );
  }

  async function seleccionarArchivoBackup(e: ChangeEvent<HTMLInputElement>) {
    setErrorBackup('');
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    try {
      const texto = await archivo.text();
      const parsed = parsearBackupCompleto(texto, urlBase);
      if (bundle.clientes.length === 0) {
        onRestaurarBackup(parsed);
        setProgreso(`Copia restaurada: ${parsed.bundle.clientes.length} sitios cargados.`);
      } else {
        setBackupPendiente(parsed);
      }
    } catch (err) {
      setErrorBackup(err instanceof Error ? err.message : 'No se pudo leer el backup.');
    }
  }

  const fechaUltimoBackup = ultimoBackup
    ? new Date(ultimoBackup).toLocaleString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Aún no has descargado ninguna copia';

  const baseLimpia = urlBase.replace(/\/$/, '');
  const varianteActivaObj = VARIANTES.find((v) => v.id === varianteMovil) || VARIANTES[0];

  const bloqueCli = (
    <pre className="text-[11px] sm:text-xs font-mono text-slate-300 overflow-x-auto max-w-full leading-relaxed pt-2">
{`# Publicar webs desde un backup en public/<slug>/ (dominio fijo pages.dev)
npm run motor:publicar -- web-generator-backup.json

# Ejecutar tests unitarios del motor v5
npm run motor:test

# Compilar lote aislado en motor/dist-demos/
node motor/generar.mjs --modo=demo`}
    </pre>
  );

  return (
    <div className="space-y-6 sm:space-y-8 min-w-0">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Motor estático v5</h1>
          <p className="text-sm text-slate-500 mt-1">
            Galería de las 4 arquitecturas agnósticas, verificación WCAG AA de las 10 paletas y exportación por lotes.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <button
            type="button"
            disabled={!bundle.clientes.length}
            onClick={descargarClientesJson}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-medium text-slate-700"
          >
            <FileJson className="w-3.5 h-3.5 shrink-0" />
            Exportar clientes.json
          </button>
          <button
            type="button"
            disabled={generandoZip || !bundle.clientes.length}
            onClick={descargarLoteZip}
            className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] sm:min-h-0 sm:py-2 rounded-md bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            {generandoZip ? 'Generando ZIP...' : `Descargar lote (${bundle.clientes.length} webs)`}
          </button>
        </div>
      </div>

      {progreso && (
        <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm text-blue-800">
          {progreso}
        </div>
      )}

      {/* Dominio fijo + Publicación Cloudflare Pages */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0 space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
              Dominio fijo en Cloudflare Pages
            </span>
            <p className="text-sm font-mono font-medium text-slate-900 break-all">
              {baseLimpia}/<span className="text-blue-700">&lt;slug&gt;</span>
            </p>
          </div>
          <div className="text-xs text-slate-500">
            4 arquitecturas · 10 paletas AA · {Object.keys(TIPOGRAFIAS).length} pares tipográficos · 4 texturas
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Globe className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Publicar en rutas independientes (/{`<slug>`})</span>
            </div>
            <p className="text-xs text-slate-500 max-w-2xl">
              En tu navegador las webs ya se abren solas en <span className="font-mono text-slate-700">{baseLimpia}/web-1</span>.
              Para que cualquiera pueda abrirlas públicamente, descarga el paquete <strong className="text-slate-700">public/</strong> o usa{' '}
              <span className="font-mono text-slate-700">npm run motor:publicar</span> antes de subir a GitHub.
            </p>
          </div>
          <button
            type="button"
            disabled={generandoZip || !bundle.clientes.length}
            onClick={descargarPaquetePublicPages}
            className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[42px] sm:min-h-0 sm:py-2 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-45 text-white text-xs font-semibold shrink-0"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            Descargar public/ ({bundle.clientes.length})
          </button>
        </div>
      </div>

      {/* Almacenamiento IndexedDB + Copia de seguridad completa */}
      <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Database className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Copia de seguridad y almacenamiento</span>
            </div>
            <p className="text-xs text-slate-500">
              Guardado automático en <strong className="text-slate-700">{motorAlmacen === 'indexeddb' ? 'IndexedDB' : 'localStorage'}</strong> ·{' '}
              <span className="font-mono tabular-nums">{formatearTamanoBytes(tamanoBytes)}</span> usados · Última copia: {fechaUltimoBackup}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto shrink-0">
            <button
              type="button"
              disabled={!bundle.clientes.length}
              onClick={exportarBackup}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[42px] sm:min-h-0 sm:py-2 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-45 text-white text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              Descargar backup (.json)
            </button>
            <label className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[42px] sm:min-h-0 sm:py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer">
              <Upload className="w-3.5 h-3.5 shrink-0" />
              Restaurar backup
              <input
                type="file"
                accept=".json,application/json"
                onChange={seleccionarArchivoBackup}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {errorBackup && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {errorBackup}
          </div>
        )}

        {backupPendiente && (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <span className="text-amber-900">
              El backup contiene <strong>{backupPendiente.bundle.clientes.length} sitios</strong> y sus ajustes/fotos. ¿Reemplazar tu biblioteca actual?
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onRestaurarBackup(backupPendiente);
                  setBackupPendiente(null);
                }}
                className="px-3 min-h-[38px] rounded-md bg-amber-700 hover:bg-amber-800 text-white font-semibold"
              >
                Reemplazar todo
              </button>
              <button
                type="button"
                onClick={() => setBackupPendiente(null)}
                className="px-3 min-h-[38px] rounded-md border border-amber-300 bg-white text-amber-900 font-medium"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Galería comparativa: 1 vista con pestañas en móvil/tablet (ligera y rápida), 2x2 en escritorio */}
      {muestra && (
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">Comparativa de los 4 layouts</h2>
            {muestraGuardada ? (
              <button
                type="button"
                onClick={() => onAbrirEstudio(muestraGuardada.id)}
                className="text-xs font-medium text-blue-700 hover:underline self-start sm:self-auto"
              >
                Personalizar «{muestraGuardada.identidad.nombre}» en Estudio
              </button>
            ) : (
              <span className="text-xs text-slate-500">
                Mostrando vista de muestra (sin guardar en Proyectos)
              </span>
            )}
          </div>

          {esEscritorio ? (
            <div className="grid grid-cols-2 gap-4">
              {VARIANTES.map(({ id, desc }) => (
                <div key={id} className="bg-white border border-slate-200 rounded-lg p-3 space-y-2.5 min-w-0">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900">{ETIQUETAS_VARIANTE[id]}</h3>
                      <p className="text-xs text-slate-500">{desc}</p>
                    </div>
                  </div>
                  <DemoPreview
                    cliente={muestra}
                    pagina="inicio"
                    paletaId={muestra.tema.paletaId}
                    variante={id}
                    modo="demo"
                    dispositivo="escritorio"
                    urlBase={baseLimpia}
                    altoClassName="h-[360px]"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-3 min-w-0">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {VARIANTES.map(({ id }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setVarianteMovil(id)}
                    className={`min-h-[40px] px-2.5 rounded-md border text-xs font-medium transition-colors ${
                      varianteMovil === id
                        ? 'border-blue-700 bg-blue-50 text-blue-800 font-semibold'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    {ETIQUETAS_VARIANTE[id]}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 px-0.5">{varianteActivaObj.desc}</p>
              <DemoPreview
                cliente={muestra}
                pagina="inicio"
                paletaId={muestra.tema.paletaId}
                variante={varianteMovil}
                modo="demo"
                dispositivo="movil"
                urlBase={baseLimpia}
                modoSimpleMovil={esMovil}
                onCambiarVariante={setVarianteMovil}
                altoClassName="h-[58dvh] min-h-[380px] max-h-[560px]"
              />
            </div>
          )}
        </section>
      )}

      {/* Matriz WCAG AA */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Verificación WCAG AA de las 10 paletas</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
          {matriz.map(({ paleta, pares }) => (
            <div key={paleta.id} className="bg-white border border-slate-200 rounded-lg p-4 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900 truncate">
                  {paleta.nombre}
                  {paleta.esOscura && (
                    <span className="ml-2 text-[11px] font-normal text-slate-400">Oscura</span>
                  )}
                </span>
                <div className="flex gap-1 shrink-0">
                  <span
                    className="w-4 h-4 rounded-sm border border-black/10"
                    style={{ backgroundColor: paleta.primario }}
                    title="Primario"
                  />
                  <span
                    className="w-4 h-4 rounded-sm border border-black/10"
                    style={{ backgroundColor: paleta.acento }}
                    title="Acento"
                  />
                  <span
                    className="w-4 h-4 rounded-sm border border-black/10"
                    style={{ backgroundColor: paleta.fondo }}
                    title="Fondo"
                  />
                </div>
              </div>
              <ul className="space-y-1.5 text-xs">
                {pares.map((par) => (
                  <li key={par.nombre} className="flex items-center justify-between text-slate-600">
                    <span className="truncate pr-2">{par.nombre}</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-emerald-700 font-medium shrink-0">
                      <Check className="w-3 h-3" />
                      {par.ratio}:1
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Comandos CLI: desplegable compacto en móvil, visible directamente en escritorio */}
      {esMovil ? (
        <details className="bg-slate-900 text-slate-100 rounded-lg p-4 min-w-0 group">
          <summary className="flex items-center justify-between gap-2 text-sm font-semibold cursor-pointer list-none">
            <span className="inline-flex items-center gap-2">
              <Terminal className="w-4 h-4 text-slate-400 shrink-0" />
              Comandos CLI para ordenador
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          {bloqueCli}
        </details>
      ) : (
        <section className="bg-slate-900 text-slate-100 rounded-lg p-5 space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Terminal className="w-4 h-4 text-slate-400 shrink-0" />
            CLI local sin dependencias (Node 18+)
          </div>
          {bloqueCli}
        </section>
      )}
    </div>
  );
}
