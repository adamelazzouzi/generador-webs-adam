import {
  DENSIDADES as DENSIDADES_RAW,
  ESTILOS_BORDE as ESTILOS_BORDE_RAW,
  PALETAS as PALETAS_RAW,
  TEXTURAS_FONDO as TEXTURAS_FONDO_RAW,
  TIPOGRAFIAS as TIPOGRAFIAS_RAW,
  auditarPaleta as auditarPaletaRaw,
  esHexValido,
  obtenerDensidad as obtenerDensidadRaw,
  obtenerEstiloBorde as obtenerEstiloBordeRaw,
  obtenerPaleta as obtenerPaletaRaw,
  obtenerTextura as obtenerTexturaRaw,
  obtenerTipografia as obtenerTipografiaRaw,
  ratioContraste,
} from '../../motor/src/lib/tema.mjs';
import type {
  DensidadId,
  EstiloBordeId,
  PaletaId,
  Subnicho,
  TexturaFondoId,
  TipografiaId,
} from '../types';

export interface Paleta {
  id: PaletaId;
  nombre: string;
  esOscura: boolean;
  fondo: string;
  superficie: string;
  superficieAlt: string;
  borde: string;
  primario: string;
  acento: string;
  acentoHover: string;
  texto: string;
  textoSecundario: string;
  textoSobrePrimario: string;
  textoSobreAcento: string;
}

export interface TipografiaDef {
  id: TipografiaId;
  nombre: string;
  descripcion: string;
  titulo: string;
  cuerpo: string;
  googleQuery: string;
}

export interface EstiloBordeDef {
  id: EstiloBordeId;
  nombre: string;
  radio: string;
  radioSm: string;
  radioBtn: string;
}

export interface TexturaFondoDef {
  id: TexturaFondoId;
  nombre: string;
}

export interface DensidadDef {
  id: DensidadId;
  nombre: string;
  seccionPy: string;
  gapGrid: string;
}

export interface ResultadoContraste {
  nombre: string;
  fg: string;
  bg: string;
  minimo: number;
  ratio: number;
  cumpleAA: boolean;
}

export const PALETAS = PALETAS_RAW as unknown as Record<PaletaId, Paleta>;
export const TIPOGRAFIAS = TIPOGRAFIAS_RAW as unknown as Record<TipografiaId, TipografiaDef>;
export const ESTILOS_BORDE = ESTILOS_BORDE_RAW as unknown as Record<EstiloBordeId, EstiloBordeDef>;
export const TEXTURAS_FONDO = TEXTURAS_FONDO_RAW as unknown as Record<TexturaFondoId, TexturaFondoDef>;
export const DENSIDADES = DENSIDADES_RAW as unknown as Record<DensidadId, DensidadDef>;

export const obtenerPaleta = obtenerPaletaRaw as unknown as (
  paletaId?: string,
  acentoPersonalizado?: string,
) => Paleta;
export const obtenerTipografia = obtenerTipografiaRaw as unknown as (
  tipografiaId?: string,
) => TipografiaDef;
export const obtenerEstiloBorde = obtenerEstiloBordeRaw as unknown as (
  estiloBorde?: string,
) => EstiloBordeDef;
export const obtenerTextura = obtenerTexturaRaw as unknown as (
  texturaId?: string,
) => TexturaFondoDef;
export const obtenerDensidad = obtenerDensidadRaw as unknown as (
  densidadId?: string,
) => DensidadDef;
export const auditarPaleta = auditarPaletaRaw as unknown as (
  paleta: Paleta,
) => ResultadoContraste[];

export { esHexValido, ratioContraste };

export const IMAGENES_SUBNICHO: Record<Subnicho, string> = {
  mecanica: '/shared/imagenes/mecanica.jpg',
  'chapa-pintura': '/shared/imagenes/chapa-pintura.jpg',
  motos: '/shared/imagenes/motos.jpg',
  camiones: '/shared/imagenes/camiones.jpg',
  peluqueria: '/shared/imagenes/peluqueria.jpg',
  barberia: '/shared/imagenes/peluqueria.jpg',
  estetica: '/shared/imagenes/peluqueria-detalle.jpg',
  reformas: '/shared/imagenes/reformas.jpg',
  fontaneria: '/shared/imagenes/reformas-detalle.jpg',
  electricidad: '/shared/imagenes/reformas.jpg',
  restaurante: '/shared/imagenes/hosteleria.jpg',
  cafeteria: '/shared/imagenes/hosteleria-detalle.jpg',
  bar: '/shared/imagenes/hosteleria.jpg',
  clinica: '/shared/imagenes/salud.jpg',
  fisioterapia: '/shared/imagenes/salud.jpg',
  dentista: '/shared/imagenes/salud-detalle.jpg',
  gimnasio: '/shared/imagenes/salud.jpg',
  general: '/shared/imagenes/reformas.jpg',
};
