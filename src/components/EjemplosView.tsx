import { useMemo, useState } from 'react';
import { ExternalLink, Eye, Shuffle, SlidersHorizontal } from 'lucide-react';
import { EJEMPLOS_DEMO } from '../data/ejemplosDemo';
import {
  ETIQUETAS_SECTOR,
  ETIQUETAS_VARIANTE,
  type Cliente,
  type SectorId,
} from '../types';
import { IMAGEN_MAP } from '../lib/motorBridge';
import { IMAGENES_SUBNICHO, PALETAS, TIPOGRAFIAS } from '../lib/tema';

interface EjemplosViewProps {
  onAbrirWebSola: (slug: string) => void;
  onEditarCopia: (sitio: Cliente) => void;
  onIrAGenerar: () => void;
  onSorprendeme: () => void;
  onAbrirTutorial: () => void;
}

const SECTORES_ORDEN: Array<'todos' | SectorId> = [
  'todos',
  'hosteleria',
  'salud',
  'talleres',
  'peluqueria',
  'reformas',
  'negocio',
];

function obtenerFotoEjemplo(sitio: Cliente): string {
  const hero = sitio.assets.heroFile;
  if (hero && IMAGEN_MAP[hero]) return IMAGEN_MAP[hero];
  return IMAGENES_SUBNICHO[sitio.identidad.subnicho] || IMAGEN_MAP['reformas.jpg'];
}

export function EjemplosView({
  onAbrirWebSola,
  onEditarCopia,
  onIrAGenerar,
  onSorprendeme,
  onAbrirTutorial,
}: EjemplosViewProps) {
  const [sectorFiltro, setSectorFiltro] = useState<'todos' | SectorId>('todos');

  const visibles = useMemo(() => {
    if (sectorFiltro === 'todos') return EJEMPLOS_DEMO;
    return EJEMPLOS_DEMO.filter((e) => e.sitio.identidad.sector === sectorFiltro);
  }, [sectorFiltro]);

  return (
    <div className="space-y-6 min-w-0">
      {/* Cabecera de la galería Beta */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7] dark:border-[#26282D]">
        <div className="min-w-0 max-w-2xl">
          <div className="flex items-center gap-2 text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] mb-1.5">
            <span>Versión Beta</span>
            <span aria-hidden="true" className="text-[#D4D4D8] dark:text-[#34373E]">·</span>
            <span className="tabular-nums">{EJEMPLOS_DEMO.length} webs listas para abrir</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111315] dark:text-[#F4F5F7]">
            Galería de ejemplos
          </h1>
          <p className="text-[13px] sm:text-[14px] text-[#52525B] dark:text-[#A1A1AA] mt-1.5 leading-relaxed">
            Pulsa <strong className="text-[#111315] dark:text-[#F4F5F7] font-medium">Abrir web</strong> para verla a pantalla completa sin salir de la app, o duplícala para cambiar colores, textos y diseño en el Estudio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onAbrirTutorial}
            className="inline-flex items-center justify-center gap-1.5 px-3 h-[36px] rounded-md studio-btn-secondary text-[13px] font-medium cursor-pointer"
          >
            Guía rápida
          </button>
          <button
            type="button"
            onClick={onSorprendeme}
            data-tutorial="sorprendeme-btn"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 h-[36px] rounded-md studio-btn-secondary text-[13px] font-medium cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            Sorpréndeme
          </button>
          <button
            type="button"
            onClick={onIrAGenerar}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 h-[36px] rounded-md studio-btn-primary text-[13px] font-medium cursor-pointer"
          >
            Crear la mía
          </button>
        </div>
      </div>

      {/* Filtros por sector */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="Filtrar ejemplos por sector">
        {SECTORES_ORDEN.map((id) => {
          const activo = sectorFiltro === id;
          const total =
            id === 'todos'
              ? EJEMPLOS_DEMO.length
              : EJEMPLOS_DEMO.filter((e) => e.sitio.identidad.sector === id).length;
          const label = id === 'todos' ? 'Todos' : ETIQUETAS_SECTOR[id].split(' / ')[0];
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activo}
              onClick={() => setSectorFiltro(id)}
              className={`inline-flex items-center gap-1.5 px-3 h-[34px] rounded-md border text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activo
                  ? 'border-[#111315] dark:border-[#F4F5F7] bg-[#111315] dark:bg-[#F4F5F7] text-[#FFFFFF] dark:text-[#111315]'
                  : 'border-[#E4E4E7] dark:border-[#26282D] bg-[#FFFFFF] dark:bg-[#141518] text-[#52525B] dark:text-[#A1A1AA] hover:border-[#D4D4D8] dark:hover:border-[#34373E] hover:text-[#111315] dark:hover:text-[#F4F5F7]'
              }`}
            >
              <span>{label}</span>
              <span
                className={`text-[11px] font-mono tabular-nums ${
                  activo ? 'opacity-75' : 'text-[#71717A] dark:text-[#848894]'
                }`}
              >
                {total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Rejilla de 10 webs generadas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        {visibles.map(({ sitio, resumen, destacado }) => {
          const paleta = PALETAS[sitio.tema.paletaId] || PALETAS['acero-azul'];
          const typo = TIPOGRAFIAS[sitio.tema.tipografiaId || 'jakarta-dm'] || TIPOGRAFIAS['jakarta-dm'];
          const arquitectura = ETIQUETAS_VARIANTE[sitio.tema.variante || 'editorial'];
          const hrefNuevaPestana = `/${encodeURIComponent(sitio.slug)}`;

          return (
            <article
              key={sitio.id}
              className="group bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-lg overflow-hidden flex flex-col min-w-0 transition-colors hover:border-[#D4D4D8] dark:hover:border-[#34373E]"
            >
              <button
                type="button"
                onClick={() => onAbrirWebSola(sitio.slug)}
                aria-label={`Abrir ${sitio.identidad.nombre}`}
                className="relative h-44 bg-[#F4F4F5] dark:bg-[#1C1E22] overflow-hidden block w-full text-left shrink-0 cursor-pointer"
              >
                <img
                  src={obtenerFotoEjemplo(sitio)}
                  alt={sitio.identidad.nombre}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </button>

              <div className="p-4 flex-1 flex flex-col gap-3 min-w-0">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-[15px] font-semibold text-[#111315] dark:text-[#F4F5F7] truncate">
                      {sitio.identidad.nombre}
                    </h2>
                    <div
                      className="flex items-center gap-1 shrink-0 pt-1"
                      title={`Paleta: ${paleta.nombre}`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-xs border border-black/15 dark:border-white/20"
                        style={{ backgroundColor: paleta.primario }}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-xs border border-black/15 dark:border-white/20"
                        style={{ backgroundColor: paleta.acento }}
                      />
                    </div>
                  </div>
                  <p className="text-[12px] text-[#52525B] dark:text-[#A1A1AA] truncate">
                    {sitio.identidad.categoria} · {sitio.ubicacion.municipio}
                  </p>
                  <p className="text-[12.5px] text-[#52525B] dark:text-[#A1A1AA] leading-relaxed pt-1 line-clamp-2">
                    {resumen}
                  </p>
                </div>

                <div className="pt-2.5 mt-auto border-t border-[#E4E4E7] dark:border-[#26282D] flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#71717A] dark:text-[#848894]">
                    <span className="truncate">{destacado || arquitectura}</span>
                    <span className="truncate shrink-0">{typo.nombre.split(' + ')[0]}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAbrirWebSola(sitio.slug)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-[36px] px-3 rounded-md studio-btn-primary text-[12.5px] font-medium whitespace-nowrap cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>Abrir web</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditarCopia(sitio)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-[36px] px-3 rounded-md studio-btn-secondary text-[12.5px] font-medium whitespace-nowrap cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                      <span>Editar</span>
                    </button>
                    <a
                      href={hrefNuevaPestana}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Abrir en una pestaña nueva"
                      aria-label={`Abrir ${sitio.identidad.nombre} en una pestaña nueva`}
                      className="w-[36px] h-[36px] rounded-md studio-btn-secondary inline-flex items-center justify-center shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
