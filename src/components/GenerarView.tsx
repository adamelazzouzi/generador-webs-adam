import { useMemo, useState, type ChangeEvent } from 'react';
import { FileCode2, FileSpreadsheet, FileText, FolderUp, Plus } from 'lucide-react';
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

type MetodoGeneracion = 'formulario' | 'texto' | 'lote' | 'json';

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
    nombre: 'Estudio Norte Digital',
    categoria: 'Diseño y estrategia digital',
    municipio: 'Madrid',
    provincia: 'Madrid',
    telefono: '+34 655 18 92 40',
    email: 'hola@estudionorte.es',
    horario: 'Lunes a viernes 09:30–18:30',
    variante: 'bento-tecnico',
    paletaId: 'obsidiana-lima',
    tipografiaId: 'space-inter',
    texturaFondo: 'rejilla',
    densidad: 'equilibrada',
    textoEjemplo: `Nombre: Estudio Norte Digital
Sector: negocio
Categoría: Diseño y estrategia digital
Ciudad: Madrid
Provincia: Madrid
Teléfono: +34 655 18 92 40
Email: hola@estudionorte.es
Horario: Lun–Vie 09:30–18:30
Lema: Construimos marcas, webs y sistemas digitales pensados para convertir y durar.
Servicios: Identidad visual, Diseño web a medida, Sistemas de producto, Consultoría digital`,
  },
  peluqueria: {
    nombre: 'Brisa Studio',
    categoria: 'Estudio creativo y estética',
    municipio: 'Barcelona',
    provincia: 'Barcelona',
    telefono: '+34 622 31 44 90',
    email: 'citas@brisastudio.es',
    horario: 'Martes a sábado 10:00–20:00',
    variante: 'impacto-split',
    paletaId: 'marfil-terracota',
    tipografiaId: 'fraunces-dm',
    texturaFondo: 'atmosfera',
    densidad: 'amplia',
    textoEjemplo: `Nombre: Brisa Studio
Sector: peluqueria
Categoría: Estudio creativo y estética
Ciudad: Barcelona
Teléfono: +34 622 31 44 90
Email: citas@brisastudio.es
Horario: Mar–Sáb 10:00–20:00
Lema: Dirección cuidada, sesiones sin prisas y resultados pensados para ti.
Servicios: Asesoramiento inicial, Sesiones personalizadas, Coloración y acabado, Eventos y editorial`,
  },
  reformas: {
    nombre: 'Obra y Forma',
    categoria: 'Arquitectura y proyectos',
    municipio: 'Bilbao',
    provincia: 'Vizcaya',
    telefono: '+34 644 77 12 30',
    email: 'hola@obrayforma.es',
    horario: 'Lunes a viernes 08:30–18:30',
    variante: 'taller-directo',
    paletaId: 'piedra-oliva',
    tipografiaId: 'archivo-manrope',
    texturaFondo: 'puntos',
    densidad: 'equilibrada',
    textoEjemplo: `Nombre: Obra y Forma
Sector: reformas
Categoría: Arquitectura y proyectos
Ciudad: Bilbao
Teléfono: +34 644 77 12 30
Email: hola@obrayforma.es
Horario: Lun–Vie 08:30–18:30
Lema: Presupuesto cerrado por partidas, ejecución limpia y plazos reales.
Servicios: Espacios interiores, Diseño y dirección, Instalaciones completas, Rehabilitación integral`,
  },
  talleres: {
    nombre: 'Apex Lab',
    categoria: 'Ingeniería y soporte técnico',
    municipio: 'Valencia',
    provincia: 'Valencia',
    telefono: '+34 611 45 89 20',
    email: 'soporte@apexlab.es',
    horario: 'Lunes a viernes 08:30–19:30',
    variante: 'editorial',
    paletaId: 'medianoche-cian',
    tipografiaId: 'syne-dm',
    texturaFondo: 'rejilla',
    densidad: 'compacta',
    textoEjemplo: `Nombre: Apex Lab
Sector: talleres
Categoría: Ingeniería y soporte técnico
Ciudad: Valencia
Provincia: Valencia
Teléfono: +34 611 45 89 20
Email: soporte@apexlab.es
Horario: Lun–Vie 08:30–19:30
Lema: Diagnóstico preciso, presupuesto previo y entrega puntual sin sorpresas.
Servicios: Diagnóstico técnico, Mantenimiento preventivo, Puesta a punto, Asistencia dedicada`,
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
  const [metodo, setMetodo] = useState<MetodoGeneracion>('formulario');
  const [panelMovil, setPanelMovil] = useState<'editor' | 'preview'>('editor');

  // Método 1: Formulario rápido
  const [nombre, setNombre] = useState(PRESETS.negocio.nombre);
  const [slugCustom, setSlugCustom] = useState('');
  const [sector, setSector] = useState<SectorId>('negocio');
  const [categoria, setCategoria] = useState(PRESETS.negocio.categoria);
  const [municipio, setMunicipio] = useState(PRESETS.negocio.municipio);
  const [provincia, setProvincia] = useState(PRESETS.negocio.provincia);
  const [telefono, setTelefono] = useState(PRESETS.negocio.telefono);
  const [email, setEmail] = useState(PRESETS.negocio.email);
  const [horario, setHorario] = useState(PRESETS.negocio.horario);
  const [variante, setVariante] = useState<VarianteId>(PRESETS.negocio.variante);
  const [paletaId, setPaletaId] = useState<PaletaId>(PRESETS.negocio.paletaId);
  const [tipografiaId, setTipografiaId] = useState<TipografiaId>(PRESETS.negocio.tipografiaId);
  const [estiloBorde, setEstiloBorde] = useState<EstiloBordeId>('suave');
  const [texturaFondo, setTexturaFondo] = useState<TexturaFondoId>(PRESETS.negocio.texturaFondo);
  const [densidad, setDensidad] = useState<DensidadId>(PRESETS.negocio.densidad);
  const [serviciosTexto, setServiciosTexto] = useState(
    'Identidad visual, Diseño web a medida, Sistemas de producto, Consultoría digital',
  );
  const [heroSubtitulo, setHeroSubtitulo] = useState('');

  // Método 2: Texto estructurado
  const [textoLibre, setTextoLibre] = useState(PRESETS.peluqueria.textoEjemplo);

  // Método 3: Lote CSV / Apify JSON
  const [modoCarga, setModoCarga] = useState<'fusionar' | 'reemplazar'>('fusionar');
  const [campana, setCampana] = useState('lote-nuevo');
  const [sectorForzado, setSectorForzado] = useState<'' | SectorId>('');
  const [excluirConWeb, setExcluirConWeb] = useState(true);
  const [rawBatch, setRawBatch] = useState('');
  const [nombreArchivo, setNombreArchivo] = useState('lote.csv');

  // Mensajes
  const [error, setError] = useState('');
  const [okMsg, setOkMsg] = useState('');

  const previewFormulario = useMemo(() => {
    const servicios = serviciosTexto
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((titulo) => ({
        titulo,
        desc: `Servicio especializado de ${titulo.toLowerCase()} con atención directa y resultado cuidado.`,
      }));
    const slugFinal = limpiarSlug(slugCustom || nombre || 'web-1') || 'web-1';
    return crearSitioManualEnNavegador({
      nombre: nombre || 'Nuevo Sitio Web',
      slug: slugFinal,
      sector,
      categoria,
      municipio,
      provincia: provincia || municipio,
      telefono,
      email,
      horario,
      variante,
      paletaId,
      tipografiaId,
      estiloBorde,
      texturaFondo,
      densidad,
      heroSubtitulo,
      servicios: servicios.length ? servicios : undefined,
      campana: 'creada-estudio',
    });
  }, [
    nombre,
    slugCustom,
    sector,
    categoria,
    municipio,
    provincia,
    telefono,
    email,
    horario,
    variante,
    paletaId,
    tipografiaId,
    estiloBorde,
    texturaFondo,
    densidad,
    heroSubtitulo,
    serviciosTexto,
  ]);

  const previewTexto = useMemo(() => {
    return parseTextoEstructuradoEnNavegador(textoLibre);
  }, [textoLibre]);

  function aplicarPreset(s: SectorId) {
    const p = PRESETS[s];
    setSector(s);
    setNombre(p.nombre);
    setCategoria(p.categoria);
    setMunicipio(p.municipio);
    setProvincia(p.provincia);
    setTelefono(p.telefono);
    setEmail(p.email);
    setHorario(p.horario);
    setVariante(p.variante);
    setPaletaId(p.paletaId);
    setTipografiaId(p.tipografiaId);
    setTexturaFondo(p.texturaFondo);
    setDensidad(p.densidad);
    setHeroSubtitulo('');
    const servMatch = p.textoEjemplo.match(/Servicios:\s*(.+)/);
    if (servMatch) setServiciosTexto(servMatch[1]);
  }

  function crearDesdeFormulario() {
    setError('');
    if (!nombre.trim()) {
      setError('Escribe el nombre de la web o negocio.');
      return;
    }
    onCrearSitio(previewFormulario);
  }

  function crearDesdeTexto() {
    setError('');
    if (!textoLibre.trim()) {
      setError('Pega al menos el nombre del negocio para generar la web.');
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
          `Lote procesado: ${res.anadidos} sitios añadidos (${res.duplicadosSaltados} duplicados omitidos).`,
        );
      } else {
        onReemplazarLote(bundle);
        setOkMsg(`Biblioteca reemplazada con ${bundle.clientes.length} sitios.`);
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
      setOkMsg(`JSON importado: ${res.anadidos} sitios añadidos (${res.duplicadosSaltados} duplicados omitidos).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'El archivo JSON no tiene un formato válido.');
    }
  }

  const pestanas: Array<{ id: MetodoGeneracion; titulo: string; sub: string; Icono: typeof Plus }> = [
    { id: 'formulario', titulo: 'Formulario rápido', sub: 'Desde cero con presets', Icono: Plus },
    { id: 'texto', titulo: 'Texto estructurado', sub: 'Pega notas y genera', Icono: FileText },
    { id: 'lote', titulo: 'Lote CSV / Apify', sub: 'Generación masiva', Icono: FileSpreadsheet },
    { id: 'json', titulo: 'Importar .webgen.json', sub: 'Clonar o restaurar', Icono: FileCode2 },
  ];

  return (
    <div className="space-y-5 sm:space-y-6 min-w-0">
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Generar sitios web</h1>
        <p className="text-sm text-slate-500 mt-1">
          Crea una web completa al instante con cuatro métodos deterministas y sin depender de IA.
        </p>
      </div>

      {/* Selector de método */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {pestanas.map(({ id, titulo, sub, Icono }) => {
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
              className={`text-left p-3 sm:p-4 rounded-lg border transition-colors min-w-0 ${
                activo
                  ? 'border-blue-700 bg-blue-50/50 text-slate-900'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
              }`}
            >
              <Icono className={`w-4 h-4 mb-1.5 sm:mb-2 ${activo ? 'text-blue-700' : 'text-slate-400'}`} />
              <div className="text-xs sm:text-sm font-semibold leading-snug">{titulo}</div>
              <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">{sub}</div>
            </button>
          );
        })}
      </div>

      {(metodo === 'formulario' || metodo === 'texto') && (
        <div className="sticky top-14 sm:top-16 z-20 -mx-1 px-1 py-1.5 bg-slate-50/95 backdrop-blur-sm lg:hidden">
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
              Datos y diseño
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
      )}

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}
      {okMsg && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {okMsg}
        </div>
      )}

      {/* Método 1: Formulario rápido */}
      {metodo === 'formulario' && (
        <div className="grid lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          <div
            className={`lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4 min-w-0 ${
              panelMovil === 'preview' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                Preset rápido en 1 clic
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(PRESETS) as SectorId[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => aplicarPreset(s)}
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                      sector === s
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {ETIQUETAS_SECTOR[s]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-600">Nombre de la web / marca</span>
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-600">
                  Ruta / URL pública <span className="text-slate-400 font-normal">(opcional, ej. web-1)</span>
                </span>
                <div className="mt-1 flex items-center rounded-md border border-slate-200 overflow-hidden bg-white focus-within:ring-2 focus-within:ring-blue-600/20 focus-within:border-blue-600">
                  <span className="px-2.5 py-2 text-xs font-mono text-slate-400 bg-slate-50 border-r border-slate-200 shrink-0">/</span>
                  <input
                    value={slugCustom}
                    onChange={(e) =>
                      setSlugCustom(
                        e.target.value
                          .normalize('NFD')
                          .replace(/[\u0300-\u036f]/g, '')
                          .toLowerCase()
                          .replace(/[^a-z0-9-]+/g, '-')
                          .replace(/^-+/, '')
                          .slice(0, 48),
                      )
                    }
                    placeholder={limpiarSlug(nombre) || 'web-1'}
                    className="flex-1 min-w-0 px-2.5 py-2 text-sm font-mono focus:outline-none"
                  />
                </div>
                <span className="text-[11px] font-mono text-slate-400 mt-1 block truncate">
                  {urlPublicaSitio(urlBase, limpiarSlug(slugCustom || nombre) || 'web-1')}
                </span>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Actividad / categoría</span>
                <input
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Ciudad</span>
                <input
                  value={municipio}
                  onChange={(e) => setMunicipio(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Teléfono</span>
                <input
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Email</span>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-600">Horario</span>
                <input
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-600">Lema / subtítulo (opcional)</span>
                <input
                  value={heroSubtitulo}
                  onChange={(e) => setHeroSubtitulo(e.target.value)}
                  placeholder="Si lo dejas vacío usa un texto automático"
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-600">Servicios (separados por comas)</span>
                <textarea
                  value={serviciosTexto}
                  onChange={(e) => setServiciosTexto(e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3 border-t border-slate-100 pt-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Layout</span>
                <select
                  value={variante}
                  onChange={(e) => setVariante(e.target.value as VarianteId)}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-sm"
                >
                  {Object.entries(ETIQUETAS_VARIANTE).map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Paleta</span>
                <select
                  value={paletaId}
                  onChange={(e) => setPaletaId(e.target.value as PaletaId)}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-sm"
                >
                  {Object.values(PALETAS).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Tipografía</span>
                <select
                  value={tipografiaId}
                  onChange={(e) => setTipografiaId(e.target.value as TipografiaId)}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-sm"
                >
                  {Object.values(TIPOGRAFIAS).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Bordes</span>
                <select
                  value={estiloBorde}
                  onChange={(e) => setEstiloBorde(e.target.value as EstiloBordeId)}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-sm"
                >
                  {Object.values(ESTILOS_BORDE).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Textura</span>
                <select
                  value={texturaFondo}
                  onChange={(e) => setTexturaFondo(e.target.value as TexturaFondoId)}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-sm"
                >
                  {Object.values(TEXTURAS_FONDO).map((tx) => (
                    <option key={tx.id} value={tx.id}>
                      {tx.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Densidad</span>
                <select
                  value={densidad}
                  onChange={(e) => setDensidad(e.target.value as DensidadId)}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-sm"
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
              className="w-full min-h-[44px] py-2.5 px-4 rounded-md bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
            >
              Crear web y abrir en Estudio
            </button>
          </div>

          <div
            className={`lg:col-span-7 min-w-0 ${
              panelMovil === 'editor' ? 'hidden lg:block' : 'block'
            }`}
          >
            <DemoPreview
              cliente={previewFormulario}
              pagina="inicio"
              paletaId={paletaId}
              variante={variante}
              modo="demo"
              dispositivo="escritorio"
              urlBase={urlBase}
              modoSimpleMovil={esMovil}
              mostrarDockMovil={esMovil}
              onCambiarVariante={setVariante}
              onCambiarPaleta={setPaletaId}
              altoClassName="h-[calc(100dvh-20rem)] min-h-[380px] max-h-[700px] lg:h-[680px]"
            />
          </div>
        </div>
      )}

      {/* Método 2: Texto estructurado */}
      {metodo === 'texto' && (
        <div className="grid lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          <div
            className={`lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4 min-w-0 ${
              panelMovil === 'preview' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Pega notas en formato Clave: Valor</h2>
              <p className="text-xs text-slate-500 mt-1">
                Reconoce Nombre, Sector, Categoría, Ciudad, Provincia, Dirección, Teléfono, Email, Horario, Lema y Servicios.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(PRESETS) as SectorId[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTextoLibre(PRESETS[s].textoEjemplo)}
                  className="px-2.5 py-1 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700"
                >
                  Ejemplo {ETIQUETAS_SECTOR[s].split(' ')[0]}
                </button>
              ))}
            </div>

            <textarea
              value={textoLibre}
              onChange={(e) => setTextoLibre(e.target.value)}
              rows={13}
              className="w-full rounded-md border border-slate-200 bg-slate-50 focus:bg-white p-3 font-mono text-xs leading-relaxed text-slate-800"
            />

            <button
              type="button"
              onClick={crearDesdeTexto}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-md bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
            >
              Generar web desde texto y abrir en Estudio
            </button>
          </div>

          <div
            className={`lg:col-span-7 min-w-0 ${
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
              altoClassName="h-[calc(100dvh-16rem)] min-h-[420px] max-h-[700px] lg:h-[640px]"
            />
          </div>
        </div>
      )}

      {/* Método 3: Lote masivo CSV / Apify JSON */}
      {metodo === 'lote' && (
        <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6 space-y-5 max-w-4xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Modo de carga</span>
              <select
                value={modoCarga}
                onChange={(e) => setModoCarga(e.target.value as 'fusionar' | 'reemplazar')}
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-sm"
              >
                <option value="fusionar">Añadir a los {totalActual} actuales</option>
                <option value="reemplazar">Reemplazar biblioteca</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Etiqueta de lote</span>
              <input
                value={campana}
                onChange={(e) => setCampana(e.target.value)}
                placeholder="ej. zaragoza-barberias"
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Sector</span>
              <select
                value={sectorForzado}
                onChange={(e) => setSectorForzado(e.target.value as '' | SectorId)}
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-sm"
              >
                <option value="">Detección automática</option>
                {Object.entries(ETIQUETAS_SECTOR).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2.5 text-sm text-slate-700 pt-1 xl:pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={excluirConWeb}
                onChange={(e) => setExcluirConWeb(e.target.checked)}
                className="w-5 h-5 sm:w-4 sm:h-4 rounded border-slate-300 accent-blue-700 shrink-0"
              />
              Omitir filas con web
            </label>
          </div>

          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-lg py-8 sm:py-10 px-4 cursor-pointer bg-slate-50/70 transition-colors text-center">
            <FolderUp className="w-6 h-6 text-slate-400" />
            <span className="text-sm font-medium text-slate-700">
              Selecciona un archivo .csv o .json (Apify)
            </span>
            <span className="text-xs text-slate-500">Se procesa íntegramente en tu navegador</span>
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={(e) => manejarInputArchivo(e, false)}
              className="hidden"
            />
          </label>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-medium text-slate-600">O pega contenido CSV / JSON directamente</span>
              {rawBatch && <span className="text-xs font-mono text-slate-500 truncate">{nombreArchivo}</span>}
            </div>
            <textarea
              value={rawBatch}
              onChange={(e) => setRawBatch(e.target.value)}
              rows={7}
              placeholder="Nombre,Categoría,Municipio,Provincia,Teléfono,Url"
              className="w-full rounded-md border border-slate-200 p-3 font-mono text-xs"
            />
          </div>

          <button
            type="button"
            disabled={!rawBatch.trim()}
            onClick={() => procesarArchivoBatch(rawBatch, nombreArchivo)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-md bg-blue-700 hover:bg-blue-800 disabled:opacity-40 text-white text-sm font-semibold"
          >
            Procesar lote y generar webs
          </button>
        </div>
      )}

      {/* Método 4: Importar .webgen.json */}
      {metodo === 'json' && (
        <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6 space-y-4 max-w-2xl">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Importar configuración .webgen.json (o .trama.json) y clientes.json</h2>
            <p className="text-sm text-slate-500 mt-1">
              Restaura una web exportada desde el Estudio (incluyendo textos, diseño, secciones y SEO) o importa un lote clientes.json.
            </p>
          </div>
          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-lg py-12 px-4 cursor-pointer bg-slate-50/70">
            <FileCode2 className="w-7 h-7 text-slate-400" />
            <span className="text-sm font-medium text-slate-700">Seleccionar archivo .json</span>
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
