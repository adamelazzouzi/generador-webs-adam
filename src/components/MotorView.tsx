import { useMemo, useState, type ChangeEvent } from 'react';
import { BookOpen, Check, Database, Download, FileJson, Smartphone, Upload } from 'lucide-react';
import {
  ETIQUETAS_VARIANTE,
  type Cliente,
  type ClienteOverride,
  type ClientesBundle,
  type VarianteId,
} from '../types';
import { PALETAS, auditarPaleta } from '../lib/tema';
import { EJEMPLOS_DEMO } from '../data/ejemplosDemo';
import {
  crearSitioManualEnNavegador,
  generarZipDemosEnNavegador,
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
  onAbrirTutorial: () => void;
  onAbrirBienvenidaMovil: () => void;
}

const VARIANTES: Array<{ id: VarianteId; desc: string }> = [
  { id: 'editorial', desc: 'Titular amplio arriba, foto panorámica y servicios en lista limpia.' },
  { id: 'taller-directo', desc: 'Foto y ficha de contacto lado a lado, pensado para llamar o escribir rápido.' },
  { id: 'bento-tecnico', desc: 'Portada oscura con rejilla y bloque principal destacado en el centro.' },
  { id: 'impacto-split', desc: 'Foto a ancho completo con texto superpuesto y franja de datos debajo.' },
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
  onAbrirTutorial,
  onAbrirBienvenidaMovil,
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
        nombre: 'Taller Almazán',
        sector: 'talleres',
        categoria: 'Taller mecánico',
        municipio: 'Zaragoza',
        provincia: 'Zaragoza',
        telefono: '+34 611 45 89 20',
        email: 'cita@talleralmazan.es',
        horario: 'Lunes a viernes 08:30–19:00',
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
    setProgreso(`Preparando ZIP con ${bundle.clientes.length} sitios…`);
    try {
      const blob = await generarZipDemosEnNavegador(bundle.clientes, overridesMap, urlBase);
      descargarBlob('webgen-sitios.zip', blob);
      setProgreso(`ZIP descargado (${bundle.clientes.length} sitios).`);
    } catch (e) {
      setProgreso(e instanceof Error ? e.message : 'No se pudo generar el ZIP.');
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
      `Copia descargada (${bundle.clientes.length} ${bundle.clientes.length === 1 ? 'sitio' : 'sitios'}, cambios y fotos incluidos).`,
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
        setProgreso(`Copia restaurada (${parsed.bundle.clientes.length} sitios).`);
      } else {
        setBackupPendiente(parsed);
      }
    } catch (err) {
      setErrorBackup(err instanceof Error ? err.message : 'No se pudo leer la copia.');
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
    : 'Ninguna copia descargada todavía';

  const baseLimpia = urlBase.replace(/\/$/, '');
  const varianteActivaObj = VARIANTES.find((v) => v.id === varianteMovil) || VARIANTES[0];

  return (
    <div className="space-y-6 sm:space-y-8 min-w-0">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E4E4E7] dark:border-[#26282D]">
        <div className="min-w-0">
          <div className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] mb-1">
            WebGen Beta · Uso local en navegador
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111315] dark:text-[#F4F5F7]">
            Ajustes y exportación
          </h1>
          <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1">
            Guía interactiva, instalación en móvil, copias de seguridad y comparativa de estilos.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto shrink-0">
          <button
            type="button"
            disabled={!bundle.clientes.length}
            onClick={descargarClientesJson}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 h-[36px] rounded-md studio-btn-secondary text-[13px] font-medium cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5 shrink-0" />
            clientes.json
          </button>
          <button
            type="button"
            disabled={generandoZip || !bundle.clientes.length}
            onClick={descargarLoteZip}
            className="inline-flex items-center justify-center gap-1.5 px-4 h-[36px] rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            {generandoZip ? 'Generando…' : `Descargar ZIP (${bundle.clientes.length})`}
          </button>
        </div>
      </div>

      {progreso && (
        <div className="rounded-md border border-[#E4E4E7] dark:border-[#26282D] bg-[#FFFFFF] dark:bg-[#141518] px-4 py-2.5 text-[13px] text-[#111315] dark:text-[#F4F5F7]">
          {progreso}
        </div>
      )}

      {/* Ayuda Beta y copias de seguridad */}
      <div className="bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg divide-y divide-[#E4E4E7] dark:divide-[#26282D]">
        <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h2 className="text-[14px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
              Guía interactiva e instalación
            </h2>
            <p className="text-[12.5px] text-[#52525B] dark:text-[#A1A1AA] max-w-xl leading-relaxed tabular-nums">
              {EJEMPLOS_DEMO.length} webs de ejemplo incluidas · {bundle.clientes.length} guardadas en este dispositivo. Todo funciona en el navegador sin necesidad de cuenta ni terminal.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto shrink-0">
            <button
              type="button"
              onClick={onAbrirTutorial}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 h-[36px] rounded-md studio-btn-secondary text-[12.5px] font-medium cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              Repetir tutorial
            </button>
            <button
              type="button"
              onClick={onAbrirBienvenidaMovil}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 h-[36px] rounded-md studio-btn-secondary text-[12.5px] font-medium cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              Cómo instalar en móvil
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                <Database className="w-4 h-4 text-[#71717A] dark:text-[#848894] shrink-0" />
                <span>Copia de seguridad local</span>
              </div>
              <p className="text-[12px] text-[#52525B] dark:text-[#A1A1AA] tabular-nums">
                {motorAlmacen === 'indexeddb' ? 'IndexedDB' : 'localStorage'} ·{' '}
                <span className="font-mono">{formatearTamanoBytes(tamanoBytes)}</span> usados · Última copia: {fechaUltimoBackup}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto shrink-0">
              <button
                type="button"
                disabled={!bundle.clientes.length}
                onClick={exportarBackup}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 h-[36px] rounded-md studio-btn-primary text-[12px] font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                Guardar copia (.json)
              </button>
              <label className="inline-flex items-center justify-center gap-1.5 px-3.5 h-[36px] rounded-md studio-btn-secondary text-[12px] font-medium cursor-pointer">
                <Upload className="w-3.5 h-3.5 shrink-0" />
                Restaurar copia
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
            <div className="rounded-md border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-[12px] text-red-700 dark:text-red-200">
              {errorBackup}
            </div>
          )}

          {backupPendiente && (
            <div className="rounded-md border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px]">
              <span className="text-amber-900 dark:text-amber-200">
                La copia tiene <strong>{backupPendiente.bundle.clientes.length} sitios</strong> con sus cambios y fotos. ¿Sustituir los actuales?
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onRestaurarBackup(backupPendiente);
                    setBackupPendiente(null);
                  }}
                  className="px-3 h-[32px] rounded-md bg-amber-700 hover:bg-amber-800 text-white font-medium cursor-pointer"
                >
                  Sustituir todo
                </button>
                <button
                  type="button"
                  onClick={() => setBackupPendiente(null)}
                  className="px-3 h-[32px] rounded-md studio-btn-secondary font-medium cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Comparativa de los 4 diseños */}
      {muestra && (
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
              Los cuatro diseños lado a lado
            </h2>
            {muestraGuardada ? (
              <button
                type="button"
                onClick={() => onAbrirEstudio(muestraGuardada.id)}
                className="text-[12px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline self-start sm:self-auto cursor-pointer"
              >
                Abrir «{muestraGuardada.identidad.nombre}» en Estudio
              </button>
            ) : (
              <span className="text-[12px] text-[#71717A] dark:text-[#848894]">
                Vista de ejemplo (sin guardar)
              </span>
            )}
          </div>

          {esEscritorio ? (
            <div className="grid grid-cols-2 gap-4">
              {VARIANTES.map(({ id, desc }) => (
                <div
                  key={id}
                  className="bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg p-3 space-y-2.5 min-w-0"
                >
                  <div className="px-1">
                    <h3 className="text-[13px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                      {ETIQUETAS_VARIANTE[id]}
                    </h3>
                    <p className="text-[12px] text-[#52525B] dark:text-[#A1A1AA]">{desc}</p>
                  </div>
                  <DemoPreview
                    cliente={muestra}
                    pagina="inicio"
                    paletaId={muestra.tema.paletaId}
                    variante={id}
                    modo="demo"
                    dispositivo="escritorio"
                    urlBase={baseLimpia}
                    altoClassName="h-[340px]"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg p-3 space-y-3 min-w-0">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {VARIANTES.map(({ id }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setVarianteMovil(id)}
                    className={`h-[34px] px-2 rounded-md border text-[12px] font-medium transition-colors ${
                      varianteMovil === id
                        ? 'border-[#111315] dark:border-[#F4F5F7] bg-[#111315] dark:bg-[#F4F5F7] text-[#FFFFFF] dark:text-[#111315]'
                        : 'border-[#E4E4E7] dark:border-[#26282D] bg-[#FAFAFA] dark:bg-[#1C1E22] text-[#52525B] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {ETIQUETAS_VARIANTE[id]}
                  </button>
                ))}
              </div>
              <p className="text-[12px] text-[#52525B] dark:text-[#A1A1AA] px-0.5">
                {varianteActivaObj.desc}
              </p>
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

      {/* Contraste WCAG AA */}
      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
          Contraste verificado de las 10 paletas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {matriz.map(({ paleta, pares }) => (
            <div
              key={paleta.id}
              className="bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg p-4 space-y-3 min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#111315] dark:text-[#F4F5F7] truncate">
                  {paleta.nombre}
                  {paleta.esOscura && (
                    <span className="ml-2 text-[11px] font-normal text-[#71717A] dark:text-[#848894]">
                      Oscura
                    </span>
                  )}
                </span>
                <div className="flex gap-1 shrink-0">
                  <span
                    className="w-3.5 h-3.5 rounded-xs border border-black/15 dark:border-white/20"
                    style={{ backgroundColor: paleta.primario }}
                    title="Primario"
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-xs border border-black/15 dark:border-white/20"
                    style={{ backgroundColor: paleta.acento }}
                    title="Acento"
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-xs border border-black/15 dark:border-white/20"
                    style={{ backgroundColor: paleta.fondo }}
                    title="Fondo"
                  />
                </div>
              </div>
              <ul className="space-y-1 text-[12px]">
                {pares.map((par) => (
                  <li
                    key={par.nombre}
                    className="flex items-center justify-between text-[#52525B] dark:text-[#A1A1AA]"
                  >
                    <span className="truncate pr-2">{par.nombre}</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-medium shrink-0">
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
    </div>
  );
}
