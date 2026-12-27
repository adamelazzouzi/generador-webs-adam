import type { ClienteOverride, ClientesBundle } from '../types';

const DB_NAME = 'web-generator-db';
const DB_VERSION = 1;
const STORE_NAME = 'estado';

const LS_BUNDLE = 'webgen-projects-v1';
const LS_OVERRIDES = 'webgen-overrides-v1';
const LS_URL = 'webgen-url-v1';
const LS_BACKUP = 'webgen-last-backup-v1';

export type ClaveAlmacen = 'bundle' | 'overrides' | 'urlBase' | 'ultimoBackup';

export interface EstadoPersistido {
  bundle: ClientesBundle;
  overridesMap: Record<string, ClienteOverride>;
  urlBase: string;
  ultimoBackup: string;
  motor: 'indexeddb' | 'localstorage';
}

export interface BackupCompleto {
  formato: 'web-generator-backup-v1';
  exportadoEn: string;
  urlBase: string;
  bundle: ClientesBundle;
  overridesMap: Record<string, ClienteOverride>;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function soportaIndexedDB(): boolean {
  try {
    return typeof indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

function abrirDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error('No se pudo abrir IndexedDB.'));
    };
  });
  return dbPromise;
}

async function idbGet<T>(clave: ClaveAlmacen): Promise<T | undefined> {
  const db = await abrirDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(clave);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet<T>(clave: ClaveAlmacen, valor: T): Promise<void> {
  const db = await abrirDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(valor, clave);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function leerLocalJson<T>(clave: string): T | undefined {
  try {
    const raw = localStorage.getItem(clave);
    if (!raw) return undefined;
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}

export async function cargarEstadoInicial(
  fallbackBundle: ClientesBundle,
  fallbackUrl: string,
): Promise<EstadoPersistido> {
  if (soportaIndexedDB()) {
    try {
      const [idbBundle, idbOverrides, idbUrl, idbBackup] = await Promise.all([
        idbGet<ClientesBundle>('bundle'),
        idbGet<Record<string, ClienteOverride>>('overrides'),
        idbGet<string>('urlBase'),
        idbGet<string>('ultimoBackup'),
      ]);

      // Migración automática desde localStorage si IndexedDB aún está vacío
      const lsBundle = idbBundle === undefined ? leerLocalJson<ClientesBundle>(LS_BUNDLE) : undefined;
      const lsOverrides =
        idbOverrides === undefined
          ? leerLocalJson<Record<string, ClienteOverride>>(LS_OVERRIDES)
          : undefined;
      let lsUrl: string | undefined;
      let lsBackup: string | undefined;
      try {
        if (idbUrl === undefined) lsUrl = localStorage.getItem(LS_URL) || undefined;
        if (idbBackup === undefined) lsBackup = localStorage.getItem(LS_BACKUP) || undefined;
      } catch {
        // Ignorar errores de lectura en localStorage
      }

      const bundleFinal = idbBundle ?? lsBundle ?? fallbackBundle;
      const overridesFinal = idbOverrides ?? lsOverrides ?? {};
      const urlFinal = idbUrl ?? lsUrl ?? fallbackUrl;
      const backupFinal = idbBackup ?? lsBackup ?? '';

      if (lsBundle !== undefined || lsOverrides !== undefined || lsUrl !== undefined) {
        await Promise.all([
          idbSet('bundle', bundleFinal),
          idbSet('overrides', overridesFinal),
          idbSet('urlBase', urlFinal),
          idbSet('ultimoBackup', backupFinal),
        ]);
        try {
          localStorage.removeItem(LS_BUNDLE);
          localStorage.removeItem(LS_OVERRIDES);
          localStorage.removeItem(LS_URL);
          localStorage.removeItem(LS_BACKUP);
        } catch {
          // Ignorar errores de limpieza en localStorage
        }
      }

      return {
        bundle: bundleFinal,
        overridesMap: overridesFinal,
        urlBase: urlFinal,
        ultimoBackup: backupFinal,
        motor: 'indexeddb',
      };
    } catch {
      // Continuar al respaldo en localStorage
    }
  }

  let urlLocal = fallbackUrl;
  let backupLocal = '';
  try {
    urlLocal = localStorage.getItem(LS_URL) || fallbackUrl;
    backupLocal = localStorage.getItem(LS_BACKUP) || '';
  } catch {
    // Ignorar
  }

  return {
    bundle: leerLocalJson<ClientesBundle>(LS_BUNDLE) ?? fallbackBundle,
    overridesMap: leerLocalJson<Record<string, ClienteOverride>>(LS_OVERRIDES) ?? {},
    urlBase: urlLocal,
    ultimoBackup: backupLocal,
    motor: 'localstorage',
  };
}

export async function guardarValor<T>(
  clave: ClaveAlmacen,
  valor: T,
  motor: 'indexeddb' | 'localstorage',
): Promise<void> {
  if (motor === 'indexeddb' && soportaIndexedDB()) {
    try {
      await idbSet(clave, valor);
      return;
    } catch {
      // Respaldo silencioso
    }
  }

  try {
    const mapaLs: Record<ClaveAlmacen, string> = {
      bundle: LS_BUNDLE,
      overrides: LS_OVERRIDES,
      urlBase: LS_URL,
      ultimoBackup: LS_BACKUP,
    };
    if (clave === 'urlBase' || clave === 'ultimoBackup') {
      localStorage.setItem(mapaLs[clave], String(valor));
    } else {
      localStorage.setItem(mapaLs[clave], JSON.stringify(valor));
    }
  } catch {
    // Límite alcanzado en fallback localStorage
  }
}

export function construirBackupCompleto(datos: {
  bundle: ClientesBundle;
  overridesMap: Record<string, ClienteOverride>;
  urlBase: string;
}): BackupCompleto {
  return {
    formato: 'web-generator-backup-v1',
    exportadoEn: new Date().toISOString(),
    urlBase: datos.urlBase,
    bundle: datos.bundle,
    overridesMap: datos.overridesMap,
  };
}

export function parsearBackupCompleto(texto: string, urlFallback: string): BackupCompleto {
  let parsed: unknown;
  try {
    parsed = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('El formato del backup no es válido.');
  }

  const obj = parsed as Record<string, unknown>;

  // Formato nativo de backup completo
  if (obj.formato === 'web-generator-backup-v1' && obj.bundle && typeof obj.bundle === 'object') {
    const bundle = obj.bundle as ClientesBundle;
    if (!Array.isArray(bundle.clientes)) {
      throw new Error('El backup no contiene una lista de proyectos válida.');
    }
    const overridesMap =
      obj.overridesMap && typeof obj.overridesMap === 'object' && !Array.isArray(obj.overridesMap)
        ? (obj.overridesMap as Record<string, ClienteOverride>)
        : {};
    return {
      formato: 'web-generator-backup-v1',
      exportadoEn: typeof obj.exportadoEn === 'string' ? obj.exportadoEn : new Date().toISOString(),
      urlBase: typeof obj.urlBase === 'string' && obj.urlBase.trim() ? obj.urlBase : urlFallback,
      bundle: {
        generadoEn: bundle.generadoEn || new Date().toISOString(),
        resumen: {
          filasEntrada: bundle.resumen?.filasEntrada ?? bundle.clientes.length,
          totalUnicos: bundle.clientes.length,
          duplicadosOmitidos: bundle.resumen?.duplicadosOmitidos ?? 0,
          moviles: bundle.resumen?.moviles ?? 0,
          fijos: bundle.resumen?.fijos ?? 0,
          municipiosFallback: bundle.resumen?.municipiosFallback ?? 0,
          nombresLimpiados: bundle.resumen?.nombresLimpiados ?? 0,
        },
        clientes: bundle.clientes,
      },
      overridesMap,
    };
  }

  // Compatibilidad con clientes.json directo
  if (Array.isArray(obj.clientes)) {
    const bundle = obj as unknown as ClientesBundle;
    return {
      formato: 'web-generator-backup-v1',
      exportadoEn: new Date().toISOString(),
      urlBase: urlFallback,
      bundle: {
        generadoEn: bundle.generadoEn || new Date().toISOString(),
        resumen: {
          filasEntrada: bundle.resumen?.filasEntrada ?? bundle.clientes.length,
          totalUnicos: bundle.clientes.length,
          duplicadosOmitidos: bundle.resumen?.duplicadosOmitidos ?? 0,
          moviles: bundle.resumen?.moviles ?? 0,
          fijos: bundle.resumen?.fijos ?? 0,
          municipiosFallback: bundle.resumen?.municipiosFallback ?? 0,
          nombresLimpiados: bundle.resumen?.nombresLimpiados ?? 0,
        },
        clientes: bundle.clientes,
      },
      overridesMap: {},
    };
  }

  throw new Error('Selecciona un archivo de backup de Web Generator (.json).');
}

export function formatearTamanoBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function calcularTamanoAlmacen(
  bundle: ClientesBundle,
  overridesMap: Record<string, ClienteOverride>,
): number {
  try {
    return new Blob([JSON.stringify(bundle), JSON.stringify(overridesMap)]).size;
  } catch {
    return 0;
  }
}

export function nombreArchivoBackup(): string {
  const fecha = new Date().toISOString().slice(0, 10);
  return `web-generator-backup-${fecha}.json`;
}
