/// <reference types="vite/client" />

declare module '../../motor/src/shared/estilos.css?raw' {
  const css: string;
  export default css;
}

declare module '../../motor/src/shared/app.js?raw' {
  const js: string;
  export default js;
}

declare module '../../motor/src/lib/tema.mjs' {
  import type { EstiloBordeId, PaletaId, TipografiaId } from './types';
  export interface PaletaDef {
    id: PaletaId;
    nombre: string;
    fondo: string;
    superficie: string;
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
  export interface ResultadoContraste {
    nombre: string;
    fg: string;
    bg: string;
    minimo: number;
    ratio: number;
    cumpleAA: boolean;
  }
  export const PALETAS: Record<PaletaId, PaletaDef>;
  export const TIPOGRAFIAS: Record<TipografiaId, TipografiaDef>;
  export const ESTILOS_BORDE: Record<EstiloBordeId, EstiloBordeDef>;
  export function esHexValido(valor?: string): boolean;
  export function ratioContraste(hexA: string, hexB: string): number;
  export function obtenerPaleta(paletaId?: string, acentoPersonalizado?: string): PaletaDef;
  export function obtenerTipografia(tipografiaId?: string): TipografiaDef;
  export function obtenerEstiloBorde(estiloBorde?: string): EstiloBordeDef;
  export function auditarPaleta(paleta: PaletaDef): ResultadoContraste[];
}

declare module '../../motor/src/lib/seo.mjs' {
  import type { Cliente } from './types';
  export function generarJsonLd(cliente: Cliente, modo?: 'demo' | 'prod'): string;
  export function generarMetaHead(
    cliente: Cliente,
    opciones?: {
      modo?: 'demo' | 'prod';
      urlBase?: string;
      baseImagenes?: string;
      tituloPagina?: string;
      rutaRelativa?: string;
    },
  ): string;
}

declare module '../../motor/src/packs/index.mjs' {
  import type { FaqItem, SectorId, ServicioItem, Subnicho, TarifaItem } from './types';
  export interface PackDef {
    id: SectorId;
    nombre: string;
    schemaType: string;
    textoBotonWhatsapp: string;
    textoBotonTelefono: string;
    contactoCabecera: string;
    contactoEtiquetaPublico: string;
    pasos: ServicioItem[];
    tarifas?: TarifaItem[];
    subtituloHero: (nota: string, resenas: number) => string;
  }
  export interface ContenidoPackDef {
    servicios: ServicioItem[];
    sobreTitulo: string;
    sobreTexto: string;
    sobrePuntos: string[];
    faqs: FaqItem[];
  }
  export const SECTORES_INFO: Record<SectorId, PackDef>;
  export function obtenerPack(sector?: string): PackDef;
  export function obtenerContenidoPack(sector?: string, subnicho?: Subnicho | string): ContenidoPackDef;
}

declare module '../../motor/src/lib/normalizar.mjs' {
  import type { Cliente, ClientesBundle, EstiloBordeId, PaletaId, SectorId, ServicioItem, Subnicho, TipografiaId, VarianteId } from './types';
  export function parseCSV(texto: string): Array<Record<string, string>>;
  export function normalizarRegistros(
    filas: Array<Record<string, string>>,
    opciones?: {
      incluirHashEnSlug?: boolean;
      sectorForzado?: '' | SectorId;
      campana?: string;
      excluirConWeb?: boolean;
    },
  ): { clientes: Cliente[]; resumen: ClientesBundle['resumen'] };
  export function fusionarClientes(
    existentes: Cliente[],
    nuevos: Cliente[],
  ): {
    clientes: Cliente[];
    anadidos: number;
    duplicadosSaltados: number;
    resumen: ClientesBundle['resumen'];
  };
  export function crearSitioManual(entrada?: {
    nombre?: string;
    categoria?: string;
    sector?: '' | SectorId;
    subnicho?: Subnicho;
    municipio?: string;
    provincia?: string;
    direccion?: string;
    codigoPostal?: string;
    telefono?: string;
    email?: string;
    urlMaps?: string;
    horario?: string | string[];
    campana?: string;
    paletaId?: PaletaId;
    variante?: VarianteId;
    tipografiaId?: TipografiaId;
    estiloBorde?: EstiloBordeId;
    acentoPersonalizado?: string;
    heroEtiqueta?: string;
    heroTitulo?: string;
    heroSubtitulo?: string;
    ctaPrincipal?: string;
    ctaSecundario?: string;
    sobreTitulo?: string;
    sobreTexto?: string;
    servicios?: ServicioItem[];
    seoTitulo?: string;
    descripcion?: string;
    dominio?: string;
    razonSocial?: string;
    identificadorFiscal?: string;
    heroFile?: string;
    secundariaFile?: string;
    puntuacion?: number;
    resenas?: number;
    fotoIndex?: number;
  }): Cliente;
  export function parseTextoEstructurado(texto?: string): Cliente;
}

declare module '../../motor/src/lib/override.mjs' {
  import type { Cliente, ClienteOverride, PaletaId, VarianteId } from './types';
  export const SLUGS_RESERVADOS: Set<string>;
  export function esSlugReservado(slug?: string): boolean;
  export function aplicarOverrideCliente(
    cliente: Cliente,
    opciones?: {
      modo?: 'demo' | 'prod';
      paletaId?: PaletaId;
      variante?: VarianteId;
      override?: ClienteOverride;
    },
  ): Cliente;
  export function aplicarOverrideCli(cliente: Cliente, ov?: Record<string, unknown>): Cliente;
}

declare module '../../motor/src/templates/taller.mjs' {
  import type { Cliente, VarianteId } from './types';
  export function renderPaginaInicio(
    cliente: Cliente,
    opciones?: {
      modo?: 'demo' | 'prod';
      urlBase?: string;
      baseAssets?: string;
      baseImagenes?: string;
      cssInline?: string;
      varianteOverride?: VarianteId;
      heroSrcOverride?: string;
      secSrcOverride?: string;
      rutaRelativa?: string;
    },
  ): string;
  export function renderPaginaLegal(
    cliente: Cliente,
    tipo: 'aviso-legal' | 'privacidad' | 'cookies',
    opciones?: {
      modo?: 'demo' | 'prod';
      urlBase?: string;
      baseAssets?: string;
      baseImagenes?: string;
      cssInline?: string;
      rutaRelativa?: string;
    },
  ): string;
  export function renderPagina404(
    cliente: Cliente | null,
    opciones?: {
      baseAssets?: string;
      cssInline?: string;
    },
  ): string;
}
