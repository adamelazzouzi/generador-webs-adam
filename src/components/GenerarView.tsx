import { useMemo, useState, type ChangeEvent } from 'react';
import { FileCode2, FilePlus2, FileSpreadsheet, FileText, FolderUp, Plus, RotateCcw, Shuffle } from 'lucide-react';
import {
  ETIQUETAS_SECTOR,
  ETIQUETAS_VARIANTE,
  type Cliente,
  type ClientesBundle,
  type DensidadId,
  type EstiloBordeId,
  type PaletaId,
  type SectorId,
  type TexturaFondoId,
  type TipografiaId,
  type VarianteId,
} from '../types';
import {
  crearSitioManualEnNavegador,
  ingestarArchivoEnNavegador,
  parseTextoEstructuradoEnNavegador,
} from '../lib/motorBridge';
import { DENSIDADES, ESTILOS_BORDE, PALETAS, TEXTURAS_FONDO, TIPOGRAFIAS } from '../lib/tema';
import { limpiarSlug, urlPublicaSitio } from '../lib/rutasPublicas';
import { useViewport } from '../lib/useViewport';
import { DemoPreview } from './DemoPreview';

type MetodoGeneracion = 'cero' | 'formulario' | 'texto' | 'lote' | 'json';

interface EstadoFormulario {
  nombre: string;
  slugCustom: string;
  sector: SectorId;
  categoria: string;
  municipio: string;
  provincia: string;
  telefono: string;
  email: string;
  horario: string;
  variante: VarianteId;
  paletaId: PaletaId;
  tipografiaId: TipografiaId;
  estiloBorde: EstiloBordeId;
  texturaFondo: TexturaFondoId;
  densidad: DensidadId;
  serviciosTexto: string;
  heroSubtitulo: string;
}

const ESTADO_CERO_INICIAL: EstadoFormulario = {
  nombre: '',
  slugCustom: '',
  sector: 'negocio',
  categoria: '',
  municipio: '',
  provincia: '',
  telefono: '',
  email: '',
  horario: '',
  variante: 'editorial',
  paletaId: 'acero-azul',
  tipografiaId: 'jakarta-dm',
  estiloBorde: 'suave',
  texturaFondo: 'lisa',
  densidad: 'equilibrada',
  serviciosTexto: '',
  heroSubtitulo: '',
};

interface GenerarViewProps {
  totalActual: number;
  urlBase: string;
  onCrearSitio: (sitio: Cliente) => void;
  onReemplazarLote: (bundle: ClientesBundle) => void;
  onFusionarLote: (bundle: ClientesBundle) => { anadidos: number; duplicadosSaltados: number };
}

const PRESETS: Record<
  SectorId,
  {
    nombre: string;
    categoria: string;
    municipio: string;
    provincia: string;
    telefono: string;
    email: string;
    horario: string;
    variante: VarianteId;
    paletaId: PaletaId;
    tipografiaId: TipografiaId;
    texturaFondo: TexturaFondoId;
    densidad: DensidadId;
    textoEjemplo: string;
  }
> = {
  negocio: {
    nombre: 'Asesoría Ronda',
    categoria: 'Asesoría fiscal y laboral',
    municipio: 'Madrid',
    provincia: 'Madrid',
    telefono: '+34 655 18 92 40',
    email: 'contacto@asesoriaronda.es',
    horario: 'Lunes a viernes 09:00–18:00',
    variante: 'editorial',
    paletaId: 'acero-azul',
    tipografiaId: 'jakarta-dm',
    texturaFondo: 'lisa',
    densidad: 'equilibrada',
    textoEjemplo: `Nombre: Asesoría Ronda
Sector: negocio
Categoría: Asesoría fiscal y laboral
Ciudad: Madrid
Provincia: Madrid
Teléfono: +34 655 18 92 40
Email: contacto@asesoriaronda.es
Horario: Lunes a viernes 09:00–18:00
Lema: Llevamos los impuestos, nóminas y papeles de autónomos y pymes para que tú te centres en tu negocio.
Servicios: Declaraciones fiscales, Contabilidad mensual, Nóminas y altas, Alta de autónomos`,
  },
  peluqueria: {
    nombre: 'Peluquería Soler',
    categoria: 'Peluquería y coloración',
    municipio: 'Valencia',
    provincia: 'Valencia',
    telefono: '+34 622 31 44 90',
    email: 'citas@peluqueriasoler.es',
    horario: 'Martes a sábado 09:30–19:30',
    variante: 'impacto-split',
    paletaId: 'marfil-terracota',
    tipografiaId: 'fraunces-dm',
    texturaFondo: 'atmosfera',
    densidad: 'amplia',
    textoEjemplo: `Nombre: Peluquería Soler
Sector: peluqueria
Categoría: Peluquería y coloración
Ciudad: Valencia
Provincia: Valencia
Teléfono: +34 622 31 44 90
Email: citas@peluqueriasoler.es
Horario: Martes a sábado 09:30–19:30
Lema: Corte, color y tratamientos con cita previa para atenderte puntual y con tiempo.
Servicios: Corte y peinado, Mechas y color, Hidratación capilar, Recogidos para eventos`,
  },
  reformas: {
    nombre: 'Reformas Navarro',
    categoria: 'Reformas de viviendas y locales',
    municipio: 'Bilbao',
    provincia: 'Vizcaya',
    telefono: '+34 644 77 12 30',
    email: 'presupuestos@reformasnavarro.es',
    horario: 'Lunes a viernes 08:30–18:30',
    variante: 'taller-directo',
    paletaId: 'piedra-oliva',
    tipografiaId: 'archivo-manrope',
    texturaFondo: 'puntos',
    densidad: 'equilibrada',
    textoEjemplo: `Nombre: Reformas Navarro
Sector: reformas
Categoría: Reformas de viviendas y locales
Ciudad: Bilbao
Provincia: Vizcaya
Teléfono: +34 644 77 12 30
Email: presupuestos@reformasnavarro.es
Horario: Lunes a viernes 08:30–18:30
Lema: Presupuesto por partidas antes de empezar obra, plazos realistas y limpieza al terminar cada día.
Servicios: Baños y cocinas, Albañilería y suelos, Pintura y aislamiento, Fontanería y electricidad`,
  },
  talleres: {
    nombre: 'Taller Almazán',
    categoria: 'Taller mecánico multimarca',
    municipio: 'Zaragoza',
    provincia: 'Zaragoza',
    telefono: '+34 611 45 89 20',
    email: 'cita@talleralmazan.es',
    horario: 'Lunes a viernes 08:30–19:00',
    variante: 'bento-tecnico',
    paletaId: 'medianoche-cian',
    tipografiaId: 'space-inter',
    texturaFondo: 'rejilla',
    densidad: 'equilibrada',
    textoEjemplo: `Nombre: Taller Almazán
Sector: talleres
Categoría: Taller mecánico multimarca
Ciudad: Zaragoza
Provincia: Zaragoza
Teléfono: +34 611 45 89 20
Email: cita@talleralmazan.es
Horario: Lunes a viernes 08:30–19:00
Lema: Revisión clara, diagnosis electrónica y aviso previo antes de cambiar cualquier pieza.
Servicios: Revisiones y aceite, Diagnosis electrónica, Frenos y pre-ITV, Embrague y distribución`,
  },
  hosteleria: {
    nombre: 'Asador La Plaza',
    categoria: 'Restaurante y cocina a la brasa',
    municipio: 'Sevilla',
    provincia: 'Sevilla',
    telefono: '+34 633 21 80 14',
    email: 'reservas@asadorlaplaza.es',
    horario: 'Martes a domingo 13:00–23:30',
    variante: 'impacto-split',
    paletaId: 'grafito-ambar',
    tipografiaId: 'fraunces-dm',
    texturaFondo: 'lisa',
    densidad: 'amplia',
    textoEjemplo: `Nombre: Asador La Plaza
Sector: hosteleria
Categoría: Restaurante y cocina a la brasa
Ciudad: Sevilla
Provincia: Sevilla
Teléfono: +34 633 21 80 14
Email: reservas@asadorlaplaza.es
Horario: Martes a domingo 13:00–23:30
Lema: Carnes a la brasa, pescado del día y raciones para compartir en el centro de Sevilla.
Servicios: Carta de temporada, Menú del día, Mesas de grupo, Pedidos para recoger`,
  },
  salud: {
    nombre: 'Fisioterapia Vidal',
    categoria: 'Clínica de fisioterapia',
    municipio: 'Málaga',
    provincia: 'Málaga',
    telefono: '+34 677 40 55 18',
    email: 'citas@fisiovidal.es',
    horario: 'Lunes a viernes 09:00–20:00',
    variante: 'taller-directo',
    paletaId: 'pizarra-esmeralda',
    tipografiaId: 'lora-public',
    texturaFondo: 'lisa',
    densidad: 'equilibrada',
    textoEjemplo: `Nombre: Fisioterapia Vidal
Sector: salud
Categoría: Clínica de fisioterapia
Ciudad: Málaga
Provincia: Málaga
Teléfono: +34 677 40 55 18
Email: citas@fisiovidal.es
Horario: Lunes a viernes 09:00–20:00
Lema: Sesiones individuales de 50 minutos, valoración inicial y ejercicios claros para hacer en casa.
Servicios: Fisioterapia manual, Lesiones deportivas, Dolor de espalda, Bonos de sesiones`,
  },
};

export function GenerarView({
  totalActual,
  urlBase,
  onCrearSitio,
  onReemplazarLote,
  onFusionarLote,
}: GenerarViewProps) {
  const { esMovil } = useViewport();
  const [metodo, setMetodo] = useState<MetodoGeneracion>('cero');
  const [panelMovil, setPanelMovil] = useState<'editor' | 'preview'>('editor');

  // Formulario desde cero (nada rellenado por defecto)
  const [formCero, setFormCero] = useState<EstadoFormulario>(ESTADO_CERO_INICIAL);

  // Formulario con ejemplo por sector
  const [formEjemplo, setFormEjemplo] = useState<EstadoFormulario>(() => ({
    nombre: PRESETS.negocio.nombre,
    slugCustom: '',
    sector: 'negocio',
    categoria: PRESETS.negocio.categoria,
    municipio: PRESETS.negocio.municipio,
    provincia: PRESETS.negocio.provincia,
    telefono: PRESETS.negocio.telefono,
    email: PRESETS.negocio.email,
    horario: PRESETS.negocio.horario,
    variante: PRESETS.negocio.variante,
    paletaId: PRESETS.negocio.paletaId,
    tipografiaId: PRESETS.negocio.tipografiaId,
    estiloBorde: 'suave',
    texturaFondo: PRESETS.negocio.texturaFondo,
    densidad: PRESETS.negocio.densidad,
    serviciosTexto:
      'Declaraciones fiscales, Contabilidad mensual, Nóminas y altas, Alta de autónomos',
    heroSubtitulo: '',
  }));

  // Texto
  const [textoLibre, setTextoLibre] = useState(PRESETS.talleres.textoEjemplo);

  // Lote CSV / JSON
  const [modoCarga, setModoCarga] = useState<'fusionar' | 'reemplazar'>('fusionar');
  const [campana, setCampana] = useState('lote-nuevo');
  const [sectorForzado, setSectorForzado] = useState<'' | SectorId>('');
  const [excluirConWeb, setExcluirConWeb] = useState(true);
  const [rawBatch, setRawBatch] = useState('');
  const [nombreArchivo, setNombreArchivo] = useState('lote.csv');

  const [error, setError] = useState('');
  const [okMsg, setOkMsg] = useState('');

  const esModoCero = metodo === 'cero';
  const formActivo = esModoCero ? formCero : formEjemplo;

  function actualizarFormActivo(parcial: Partial<EstadoFormulario>) {
    if (esModoCero) {
      setFormCero((prev) => ({ ...prev, ...parcial }));
    } else {
      setFormEjemplo((prev) => ({ ...prev, ...parcial }));
    }
  }

  const hayContenidoCero = Boolean(
    formCero.nombre.trim() ||
      formCero.slugCustom.trim() ||
      formCero.categoria.trim() ||
      formCero.municipio.trim() ||
      formCero.provincia.trim() ||
      formCero.telefono.trim() ||
      formCero.email.trim() ||
      formCero.horario.trim() ||
      formCero.heroSubtitulo.trim() ||
      formCero.serviciosTexto.trim(),
  );

  const previewFormulario = useMemo(() => {
    const f = formActivo;
    const servicios = f.serviciosTexto
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((titulo) => ({
        titulo,
        desc: `Información y presupuesto claro para ${titulo.toLowerCase()}.`,
      }));
    const slugFinal = limpiarSlug(f.slugCustom || f.nombre || 'web-1') || 'web-1';
    return crearSitioManualEnNavegador({
      nombre: f.nombre.trim() || 'Nuevo sitio',
      slug: slugFinal,
      sector: f.sector,
      categoria: f.categoria.trim(),
      municipio: f.municipio.trim(),
      provincia: (f.provincia || f.municipio).trim(),
      telefono: f.telefono.trim(),
      email: f.email.trim(),
      horario: f.horario.trim(),
      variante: f.variante,
      paletaId: f.paletaId,
      tipografiaId: f.tipografiaId,
      estiloBorde: f.estiloBorde,
      texturaFondo: f.texturaFondo,
      densidad: f.densidad,
      heroSubtitulo: f.heroSubtitulo.trim(),
      servicios: servicios.length ? servicios : undefined,
      campana: esModoCero ? 'desde-cero' : 'creada-estudio',
    });
  }, [formActivo, esModoCero]);

  const previewTexto = useMemo(() => parseTextoEstructuradoEnNavegador(textoLibre), [textoLibre]);

  function aplicarPreset(s: SectorId) {
    const p = PRESETS[s];
    const servMatch = p.textoEjemplo.match(/Servicios:\s*(.+)/);
    setFormEjemplo((prev) => ({
      ...prev,
      sector: s,
      nombre: p.nombre,
      categoria: p.categoria,
      municipio: p.municipio,
      provincia: p.provincia,
      telefono: p.telefono,
      email: p.email,
      horario: p.horario,
      variante: p.variante,
      paletaId: p.paletaId,
      tipografiaId: p.tipografiaId,
      texturaFondo: p.texturaFondo,
      densidad: p.densidad,
      heroSubtitulo: '',
      serviciosTexto: servMatch ? servMatch[1] : prev.serviciosTexto,
    }));
  }

  function mezclarEstiloSolo() {
    const variantes: VarianteId[] = ['editorial', 'taller-directo', 'bento-tecnico', 'impacto-split'];
    const paletas = Object.keys(PALETAS) as PaletaId[];
    const tipografias = Object.keys(TIPOGRAFIAS) as TipografiaId[];
    const bordes = Object.keys(ESTILOS_BORDE) as EstiloBordeId[];
    const texturas = Object.keys(TEXTURAS_FONDO) as TexturaFondoId[];
    const densidades = Object.keys(DENSIDADES) as DensidadId[];
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

    actualizarFormActivo({
      variante: pick(variantes),
      paletaId: pick(paletas),
      tipografiaId: pick(tipografias),
      estiloBorde: pick(bordes),
      texturaFondo: pick(texturas),
      densidad: pick(densidades),
    });
  }

  function aplicarAleatorio() {
    const sectores = Object.keys(PRESETS) as SectorId[];
    const variantes: VarianteId[] = ['editorial', 'taller-directo', 'bento-tecnico', 'impacto-split'];
    const paletas = Object.keys(PALETAS) as PaletaId[];
    const tipografias = Object.keys(TIPOGRAFIAS) as TipografiaId[];
    const bordes = Object.keys(ESTILOS_BORDE) as EstiloBordeId[];
    const texturas = Object.keys(TEXTURAS_FONDO) as TexturaFondoId[];
    const densidades = Object.keys(DENSIDADES) as DensidadId[];

    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const sectorNext = pick(sectores);
    const p = PRESETS[sectorNext];
    const servMatch = p.textoEjemplo.match(/Servicios:\s*(.+)/);
    setFormEjemplo({
      sector: sectorNext,
      nombre: p.nombre,
      slugCustom: `${limpiarSlug(p.nombre)}-${Math.random().toString(16).slice(2, 5)}`,
      categoria: p.categoria,
      municipio: p.municipio,
      provincia: p.provincia,
      telefono: p.telefono,
      email: p.email,
      horario: p.horario,
      variante: pick(variantes),
      paletaId: pick(paletas),
      tipografiaId: pick(tipografias),
      estiloBorde: pick(bordes),
      texturaFondo: pick(texturas),
      densidad: pick(densidades),
      heroSubtitulo: '',
      serviciosTexto: servMatch ? servMatch[1] : '',
    });
  }

  function crearDesdeFormulario() {
    setError('');
    if (!formActivo.nombre.trim()) {
      setError('Escribe el nombre del negocio.');
      return;
    }
    onCrearSitio(previewFormulario);
  }

  function crearDesdeTexto() {
    setError('');
    if (!textoLibre.trim()) {
      setError('Pega al menos el nombre del negocio.');
      return;
    }
    onCrearSitio(previewTexto);
  }

  function procesarArchivoBatch(contenido: string, archivoNombre: string) {
    setError('');
    setOkMsg('');
    try {
      const bundle = ingestarArchivoEnNavegador(contenido, {
        nombreArchivo: archivoNombre,
        sectorForzado,
        campana: campana.trim() || 'lote-nuevo',
        excluirConWeb,
      });
      if (modoCarga === 'fusionar') {
        const res = onFusionarLote(bundle);
        setOkMsg(
          `Importados ${res.anadidos} sitios (${res.duplicadosSaltados} duplicados omitidos).`,
        );
      } else {
        onReemplazarLote(bundle);
        setOkMsg(`Biblioteca sustituida con ${bundle.clientes.length} sitios.`);
      }
      setRawBatch('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo procesar el archivo.');
    }
  }

  async function manejarInputArchivo(e: ChangeEvent<HTMLInputElement>, soloJsonSitio = false) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (soloJsonSitio) {
      procesarArchivoJsonSitio(text, file.name);
    } else {
      setNombreArchivo(file.name);
      setRawBatch(text);
    }
    e.target.value = '';
  }

  function procesarArchivoJsonSitio(contenido: string, archivoNombre: string) {
    setError('');
    setOkMsg('');
    try {
      const parsed = JSON.parse(contenido.trim());
      if (parsed && parsed.sitio && parsed.sitio.identidad) {
        onCrearSitio({
          ...(parsed.sitio as Cliente),
          id: `web-${Math.random().toString(16).slice(2, 6)}`,
          slug: `${parsed.sitio.slug}-${Math.random().toString(16).slice(2, 4)}`,
        });
        return;
      }
      const bundle = ingestarArchivoEnNavegador(contenido, {
        nombreArchivo: archivoNombre,
        campana: 'importado-json',
      });
      const res = onFusionarLote(bundle);
      setOkMsg(`Importados ${res.anadidos} sitios (${res.duplicadosSaltados} duplicados omitidos).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'El archivo JSON no es válido.');
    }
  }

  const pestanas: Array<{ id: MetodoGeneracion; titulo: string; Icono: typeof Plus }> = [
    { id: 'cero', titulo: 'Desde cero', Icono: FilePlus2 },
    { id: 'formulario', titulo: 'Con ejemplo', Icono: Plus },
    { id: 'texto', titulo: 'Notas', Icono: FileText },
    { id: 'lote', titulo: 'CSV / Apify', Icono: FileSpreadsheet },
    { id: 'json', titulo: 'JSON', Icono: FileCode2 },
  ];

  return (
    <div className="space-y-5 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#E4E4E7] dark:border-[#26282D]">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111315] dark:text-[#F4F5F7]">
            Generar sitio
          </h1>
          <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1">
            Empieza desde cero con la ficha vacía o elige una plantilla con datos de ejemplo.
          </p>
        </div>

        {/* Control segmentado limpio */}
        <div className="inline-flex items-center p-0.5 rounded-md bg-[#F4F4F5] dark:bg-[#1C1E22] border border-[#E4E4E7] dark:border-[#26282D] overflow-x-auto no-scrollbar max-w-full">
          {pestanas.map(({ id, titulo, Icono }) => {
            const activo = metodo === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMetodo(id);
                  setPanelMovil('editor');
                  setError('');
                  setOkMsg('');
                }}
                className={`inline-flex items-center gap-1.5 px-3 h-[32px] rounded text-[12px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activo
                    ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] font-semibold shadow-2xs'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111315] dark:hover:text-[#F4F5F7] font-medium'
                }`}
              >
                <Icono className="w-3.5 h-3.5 shrink-0" />
                <span>{titulo}</span>
              </button>
            );
          })}
        </div>
      </div>

      {(metodo === 'cero' || metodo === 'formulario' || metodo === 'texto') && (
        <div className="lg:hidden grid grid-cols-2 gap-1 p-1 rounded-md bg-[#F4F4F5] dark:bg-[#1C1E22] border border-[#E4E4E7] dark:border-[#26282D]">
          <button
            type="button"
            onClick={() => {
              setPanelMovil('editor');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`h-[36px] text-[12px] font-medium rounded transition-colors ${
              panelMovil === 'editor'
                ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] shadow-2xs font-semibold'
                : 'text-[#52525B] dark:text-[#A1A1AA]'
            }`}
          >
            Datos y diseño
          </button>
          <button
            type="button"
            onClick={() => {
              setPanelMovil('preview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`h-[36px] text-[12px] font-medium rounded transition-colors ${
              panelMovil === 'preview'
                ? 'bg-[#FFFFFF] dark:bg-[#141518] text-[#111315] dark:text-[#F4F5F7] shadow-2xs font-semibold'
                : 'text-[#52525B] dark:text-[#A1A1AA]'
            }`}
          >
            Vista previa
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-md border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-[13px] text-red-700 dark:text-red-200">
          {error}
        </div>
      )}
      {okMsg && (
        <div className="rounded-md border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-[13px] text-emerald-800 dark:text-emerald-200">
          {okMsg}
        </div>
      )}

      {/* Métodos 1 y 2: Desde cero (principal, vacío) y Con ejemplo (prefilled) */}
      {(metodo === 'cero' || metodo === 'formulario') && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div
            className={`lg:col-span-5 bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg p-4 sm:p-5 space-y-4 min-w-0 ${
              panelMovil === 'preview' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  {esModoCero ? 'Tipo de negocio (base)' : 'Ejemplo por sector'}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  {esModoCero && hayContenidoCero && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormCero(ESTADO_CERO_INICIAL);
                        setError('');
                      }}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#71717A] dark:text-[#848894] hover:text-[#111315] dark:hover:text-[#F4F5F7] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3 shrink-0" />
                      Limpiar
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={esModoCero ? mezclarEstiloSolo : aplicarAleatorio}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
                  >
                    <Shuffle className="w-3 h-3 shrink-0" />
                    Mezclar estilo
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {(Object.keys(PRESETS) as SectorId[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() =>
                      esModoCero ? actualizarFormActivo({ sector: s }) : aplicarPreset(s)
                    }
                    className={`px-2.5 h-[34px] rounded-md border text-[12px] font-medium transition-colors cursor-pointer truncate ${
                      formActivo.sector === s
                        ? 'border-[#111315] dark:border-[#F4F5F7] bg-[#111315] dark:bg-[#F4F5F7] text-[#FFFFFF] dark:text-[#111315]'
                        : 'border-[#E4E4E7] dark:border-[#26282D] bg-[#FAFAFA] dark:bg-[#1C1E22] hover:border-[#D4D4D8] dark:hover:border-[#34373E] text-[#52525B] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {ETIQUETAS_SECTOR[s].split(' / ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="block sm:col-span-2">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  Nombre del negocio
                </span>
                <input
                  value={formActivo.nombre}
                  onChange={(e) => actualizarFormActivo({ nombre: e.target.value })}
                  placeholder={esModoCero ? 'Escribe el nombre del negocio' : undefined}
                  className="studio-input mt-1 h-[36px] px-3 text-[13px]"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  Dirección corta <span className="text-[#71717A] dark:text-[#848894] font-normal">(opcional)</span>
                </span>
                <div className="mt-1 flex items-center rounded-md border border-[#E4E4E7] dark:border-[#26282D] overflow-hidden bg-[#FFFFFF] dark:bg-[#141518] focus-within:border-[#2563EB] dark:focus-within:border-[#60A5FA]">
                  <span className="px-2.5 h-[36px] inline-flex items-center text-xs font-mono text-[#71717A] dark:text-[#848894] bg-[#F4F4F5] dark:bg-[#1C1E22] border-r border-[#E4E4E7] dark:border-[#26282D] shrink-0">
                    /
                  </span>
                  <input
                    value={formActivo.slugCustom}
                    onChange={(e) =>
                      actualizarFormActivo({
                        slugCustom: e.target.value
                          .normalize('NFD')
                          .replace(/[\u0300-\u036f]/g, '')
                          .toLowerCase()
                          .replace(/[^a-z0-9-]+/g, '-')
                          .replace(/^-+/, '')
                          .slice(0, 48),
                      })
                    }
                    placeholder={limpiarSlug(formActivo.nombre) || 'mi-negocio'}
                    className="flex-1 min-w-0 h-[36px] px-2.5 text-[13px] font-mono bg-transparent text-[#111315] dark:text-[#F4F5F7] focus:outline-none"
                  />
                </div>
                <span className="text-[11px] font-mono text-[#71717A] dark:text-[#848894] mt-1 block truncate">
                  {urlPublicaSitio(
                    urlBase,
                    limpiarSlug(formActivo.slugCustom || formActivo.nombre) || 'mi-negocio',
                  )}
                </span>
              </label>

              <label className="block">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Actividad</span>
                <input
                  value={formActivo.categoria}
                  onChange={(e) => actualizarFormActivo({ categoria: e.target.value })}
                  placeholder={esModoCero ? 'Ej. Cafetería, taller…' : undefined}
                  className="studio-input mt-1 h-[36px] px-3 text-[13px]"
                />
              </label>
              <label className="block">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Ciudad</span>
                <input
                  value={formActivo.municipio}
                  onChange={(e) => actualizarFormActivo({ municipio: e.target.value })}
                  placeholder={esModoCero ? 'Ej. Sevilla' : undefined}
                  className="studio-input mt-1 h-[36px] px-3 text-[13px]"
                />
              </label>
              <label className="block">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Teléfono</span>
                <input
                  value={formActivo.telefono}
                  onChange={(e) => actualizarFormActivo({ telefono: e.target.value })}
                  placeholder={esModoCero ? '+34 600 00 00 00' : undefined}
                  className="studio-input mt-1 h-[36px] px-3 text-[13px]"
                />
              </label>
              <label className="block">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Email</span>
                <input
                  value={formActivo.email}
                  onChange={(e) => actualizarFormActivo({ email: e.target.value })}
                  placeholder={esModoCero ? 'hola@minegocio.es' : undefined}
                  className="studio-input mt-1 h-[36px] px-3 text-[13px]"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Horario</span>
                <input
                  value={formActivo.horario}
                  onChange={(e) => actualizarFormActivo({ horario: e.target.value })}
                  placeholder={esModoCero ? 'Ej. Lunes a viernes 09:00–19:00' : undefined}
                  className="studio-input mt-1 h-[36px] px-3 text-[13px]"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  Frase de portada <span className="text-[#71717A] dark:text-[#848894] font-normal">(opcional)</span>
                </span>
                <input
                  value={formActivo.heroSubtitulo}
                  onChange={(e) => actualizarFormActivo({ heroSubtitulo: e.target.value })}
                  placeholder="Si lo dejas vacío se usa el texto del sector"
                  className="studio-input mt-1 h-[36px] px-3 text-[13px]"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  Servicios (separados por comas)
                </span>
                <textarea
                  value={formActivo.serviciosTexto}
                  onChange={(e) => actualizarFormActivo({ serviciosTexto: e.target.value })}
                  placeholder={esModoCero ? 'Ej. Servicio 1, Servicio 2, Servicio 3' : undefined}
                  rows={2}
                  className="studio-input mt-1 px-3 py-2 text-[13px]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3 border-t border-[#E4E4E7] dark:border-[#26282D] pt-3.5">
              <label className="block">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Diseño</span>
                <select
                  value={formActivo.variante}
                  onChange={(e) =>
                    actualizarFormActivo({ variante: e.target.value as VarianteId })
                  }
                  className="studio-input mt-1 h-[36px] px-2.5 text-[13px]"
                >
                  {Object.entries(ETIQUETAS_VARIANTE).map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Paleta</span>
                <select
                  value={formActivo.paletaId}
                  onChange={(e) =>
                    actualizarFormActivo({ paletaId: e.target.value as PaletaId })
                  }
                  className="studio-input mt-1 h-[36px] px-2.5 text-[13px]"
                >
                  {Object.values(PALETAS).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Tipografía</span>
                <select
                  value={formActivo.tipografiaId}
                  onChange={(e) =>
                    actualizarFormActivo({ tipografiaId: e.target.value as TipografiaId })
                  }
                  className="studio-input mt-1 h-[36px] px-2.5 text-[13px]"
                >
                  {Object.values(TIPOGRAFIAS).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Bordes</span>
                <select
                  value={formActivo.estiloBorde}
                  onChange={(e) =>
                    actualizarFormActivo({ estiloBorde: e.target.value as EstiloBordeId })
                  }
                  className="studio-input mt-1 h-[36px] px-2.5 text-[13px]"
                >
                  {Object.values(ESTILOS_BORDE).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Fondo</span>
                <select
                  value={formActivo.texturaFondo}
                  onChange={(e) =>
                    actualizarFormActivo({ texturaFondo: e.target.value as TexturaFondoId })
                  }
                  className="studio-input mt-1 h-[36px] px-2.5 text-[13px]"
                >
                  {Object.values(TEXTURAS_FONDO).map((tx) => (
                    <option key={tx.id} value={tx.id}>
                      {tx.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">Espaciado</span>
                <select
                  value={formActivo.densidad}
                  onChange={(e) =>
                    actualizarFormActivo({ densidad: e.target.value as DensidadId })
                  }
                  className="studio-input mt-1 h-[36px] px-2.5 text-[13px]"
                >
                  {Object.values(DENSIDADES).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nombre}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              type="button"
              onClick={crearDesdeFormulario}
              className="w-full h-[40px] px-4 rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
            >
              Crear y abrir en Estudio
            </button>
          </div>

          <div
            className={`lg:col-span-7 min-w-0 studio-drafting-grid rounded-lg border border-[#E4E4E7] dark:border-[#26282D] p-2 sm:p-4 ${
              panelMovil === 'editor' ? 'hidden lg:block' : 'block'
            }`}
          >
            {esModoCero && !hayContenidoCero ? (
              <div className="min-h-[380px] lg:h-[670px] rounded-md border border-dashed border-[#D4D4D8] dark:border-[#34373E] bg-[#FFFFFF]/80 dark:bg-[#141518]/80 flex flex-col items-center justify-center px-6 py-12 text-center">
                <div className="w-10 h-10 rounded-lg bg-[#F4F4F5] dark:bg-[#1C1E22] border border-[#E4E4E7] dark:border-[#26282D] flex items-center justify-center mb-3.5">
                  <FilePlus2 className="w-5 h-5 text-[#71717A] dark:text-[#848894]" />
                </div>
                <p className="text-[15px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                  Tu web aparecerá aquí
                </p>
                <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1.5 max-w-sm leading-relaxed">
                  Rellena el nombre del negocio (y lo que quieras añadir) para ver la vista previa en tiempo real.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMetodo('formulario');
                    setPanelMovil('editor');
                    setError('');
                  }}
                  className="mt-5 px-3.5 h-[36px] rounded-md studio-btn-secondary text-[12.5px] font-medium cursor-pointer"
                >
                  O empezar con un ejemplo
                </button>
              </div>
            ) : (
              <DemoPreview
                cliente={previewFormulario}
                pagina="inicio"
                paletaId={formActivo.paletaId}
                variante={formActivo.variante}
                modo="demo"
                dispositivo="escritorio"
                urlBase={urlBase}
                modoSimpleMovil={esMovil}
                mostrarDockMovil={esMovil}
                onCambiarVariante={(v) => actualizarFormActivo({ variante: v })}
                onCambiarPaleta={(p) => actualizarFormActivo({ paletaId: p })}
                altoClassName="h-[calc(100dvh-18rem)] min-h-[380px] max-h-[700px] lg:h-[670px]"
              />
            )}
          </div>
        </div>
      )}

      {/* Método 2: Texto */}
      {metodo === 'texto' && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div
            className={`lg:col-span-5 bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg p-4 sm:p-5 space-y-4 min-w-0 ${
              panelMovil === 'preview' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div>
              <h2 className="text-[14px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                Pega notas en líneas Clave: Valor
              </h2>
              <p className="text-[12px] text-[#52525B] dark:text-[#A1A1AA] mt-1 leading-relaxed">
                Lee Nombre, Sector, Categoría, Ciudad, Provincia, Dirección, Teléfono, Email, Horario, Lema y Servicios.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(PRESETS) as SectorId[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTextoLibre(PRESETS[s].textoEjemplo)}
                  className="px-2.5 h-[30px] rounded-md studio-btn-secondary text-[12px] cursor-pointer"
                >
                  {ETIQUETAS_SECTOR[s].split(' / ')[0]}
                </button>
              ))}
            </div>

            <textarea
              value={textoLibre}
              onChange={(e) => setTextoLibre(e.target.value)}
              rows={13}
              className="studio-input p-3 font-mono text-[12px] leading-relaxed"
            />

            <button
              type="button"
              onClick={crearDesdeTexto}
              className="w-full h-[40px] px-4 rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
            >
              Crear desde notas y abrir en Estudio
            </button>
          </div>

          <div
            className={`lg:col-span-7 min-w-0 studio-drafting-grid rounded-lg border border-[#E4E4E7] dark:border-[#26282D] p-2 sm:p-4 ${
              panelMovil === 'editor' ? 'hidden lg:block' : 'block'
            }`}
          >
            <DemoPreview
              cliente={previewTexto}
              pagina="inicio"
              paletaId={previewTexto.tema.paletaId}
              variante={previewTexto.tema.variante || 'editorial'}
              modo="demo"
              dispositivo="escritorio"
              urlBase={urlBase}
              modoSimpleMovil={esMovil}
              altoClassName="h-[calc(100dvh-16rem)] min-h-[420px] max-h-[700px] lg:h-[620px]"
            />
          </div>
        </div>
      )}

      {/* Método 3: Lote CSV / Apify */}
      {metodo === 'lote' && (
        <div className="bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg p-5 sm:p-6 space-y-5 max-w-4xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            <label className="block">
              <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Al importar
              </span>
              <select
                value={modoCarga}
                onChange={(e) => setModoCarga(e.target.value as 'fusionar' | 'reemplazar')}
                className="studio-input mt-1 h-[36px] px-2.5 text-[13px]"
              >
                <option value="fusionar">Sumar a los {totalActual} actuales</option>
                <option value="reemplazar">Sustituir biblioteca</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Etiqueta de lote
              </span>
              <input
                value={campana}
                onChange={(e) => setCampana(e.target.value)}
                placeholder="ej. zaragoza-talleres"
                className="studio-input mt-1 h-[36px] px-3 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Sector
              </span>
              <select
                value={sectorForzado}
                onChange={(e) => setSectorForzado(e.target.value as '' | SectorId)}
                className="studio-input mt-1 h-[36px] px-2.5 text-[13px]"
              >
                <option value="">Detectar automático</option>
                {Object.entries(ETIQUETAS_SECTOR).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-[13px] text-[#52525B] dark:text-[#A1A1AA] pt-1 xl:pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={excluirConWeb}
                onChange={(e) => setExcluirConWeb(e.target.checked)}
                className="w-4 h-4 rounded border-[#D4D4D8] accent-[#111315] dark:accent-[#F4F5F7] shrink-0"
              />
              Saltar filas con web
            </label>
          </div>

          <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-[#D4D4D8] dark:border-[#34373E] hover:border-[#111315] dark:hover:border-[#F4F5F7] rounded-lg py-10 px-4 cursor-pointer bg-[#FAFAFA] dark:bg-[#1C1E22]/50 transition-colors text-center">
            <FolderUp className="w-5 h-5 text-[#71717A] dark:text-[#848894]" />
            <span className="text-[13px] font-medium text-[#111315] dark:text-[#F4F5F7]">
              Elegir archivo .csv o .json
            </span>
            <span className="text-[12px] text-[#71717A] dark:text-[#848894]">
              Se lee en local sin subir datos a ningún servidor
            </span>
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={(e) => manejarInputArchivo(e, false)}
              className="hidden"
            />
          </label>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                O pega el contenido CSV / JSON
              </span>
              {rawBatch && (
                <span className="text-[12px] font-mono text-[#71717A] dark:text-[#848894] truncate">
                  {nombreArchivo}
                </span>
              )}
            </div>
            <textarea
              value={rawBatch}
              onChange={(e) => setRawBatch(e.target.value)}
              rows={7}
              placeholder="Nombre,Categoría,Municipio,Provincia,Teléfono,Url"
              className="studio-input p-3 font-mono text-[12px]"
            />
          </div>

          <button
            type="button"
            disabled={!rawBatch.trim()}
            onClick={() => procesarArchivoBatch(rawBatch, nombreArchivo)}
            className="w-full sm:w-auto px-5 h-[40px] rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
          >
            Importar lote
          </button>
        </div>
      )}

      {/* Método 4: Importar JSON */}
      {metodo === 'json' && (
        <div className="bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg p-5 sm:p-6 space-y-4 max-w-2xl">
          <div>
            <h2 className="text-[15px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
              Importar un archivo .webgen.json o clientes.json
            </h2>
            <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-1 leading-relaxed">
              Recupera un sitio exportado desde el Estudio (con textos, colores y secciones) o un lote completo. También acepta archivos antiguos .trama.json.
            </p>
          </div>
          <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-[#D4D4D8] dark:border-[#34373E] hover:border-[#111315] dark:hover:border-[#F4F5F7] rounded-lg py-12 px-4 cursor-pointer bg-[#FAFAFA] dark:bg-[#1C1E22]/50 transition-colors">
            <FileCode2 className="w-6 h-6 text-[#71717A] dark:text-[#848894]" />
            <span className="text-[13px] font-medium text-[#111315] dark:text-[#F4F5F7]">
              Elegir archivo .json
            </span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => manejarInputArchivo(e, true)}
              className="hidden"
            />
          </label>
        </div>
      )}
    </div>
  );
}
