export type SectorId = 'talleres' | 'peluqueria' | 'reformas' | 'negocio' | 'hosteleria' | 'salud';
export type Subnicho =
  | 'mecanica'
  | 'chapa-pintura'
  | 'motos'
  | 'camiones'
  | 'peluqueria'
  | 'barberia'
  | 'estetica'
  | 'reformas'
  | 'fontaneria'
  | 'electricidad'
  | 'restaurante'
  | 'cafeteria'
  | 'bar'
  | 'clinica'
  | 'fisioterapia'
  | 'dentista'
  | 'gimnasio'
  | 'general';
export type MetodoContacto = 'whatsapp' | 'telefono' | 'instagram';
export type PaletaId =
  | 'acero-azul'
  | 'grafito-ambar'
  | 'pizarra-esmeralda'
  | 'tinta-carmesi'
  | 'noche-cobalto'
  | 'piedra-oliva'
  | 'marfil-terracota'
  | 'estudio-violeta'
  | 'obsidiana-lima'
  | 'medianoche-cian';
export type VarianteId = 'editorial' | 'taller-directo' | 'bento-tecnico' | 'impacto-split';
export type TipografiaId =
  | 'jakarta-dm'
  | 'fraunces-dm'
  | 'archivo-manrope'
  | 'lora-public'
  | 'space-inter'
  | 'syne-dm';
export type EstiloBordeId = 'recto' | 'suave' | 'redondeado';
export type TexturaFondoId = 'lisa' | 'rejilla' | 'puntos' | 'atmosfera';
export type DensidadId = 'compacta' | 'equilibrada' | 'amplia';

export interface ServicioItem {
  titulo: string;
  desc: string;
}

export interface MetricaItem {
  valor: string;
  etiqueta: string;
}

export interface TestimonioItem {
  autor: string;
  rol: string;
  texto: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface TarifaItem {
  titulo: string;
  precio: string;
  periodo?: string;
  desc: string;
  features?: string[];
  destacado?: boolean;
}

export interface GaleriaItem {
  archivo?: string;
  pie: string;
}

export interface ContenidoEditable {
  heroEtiqueta?: string;
  heroTitulo?: string;
  heroSubtitulo?: string;
  ctaPrincipal?: string;
  ctaSecundario?: string;
  metricas?: MetricaItem[];
  sobreTitulo?: string;
  sobreTexto?: string;
  sobrePuntos?: string[];
  serviciosTitulo?: string;
  serviciosSubtitulo?: string;
  servicios?: ServicioItem[];
  tarifasTitulo?: string;
  tarifasSubtitulo?: string;
  tarifas?: TarifaItem[];
  galeriaTitulo?: string;
  galeriaSubtitulo?: string;
  galeria?: GaleriaItem[];
  procesoTitulo?: string;
  procesoSubtitulo?: string;
  pasos?: ServicioItem[];
  testimoniosTitulo?: string;
  testimonios?: TestimonioItem[];
  faqTitulo?: string;
  faqs?: FaqItem[];
  ctaFinalTitulo?: string;
  ctaFinalSubtitulo?: string;
  ctaFinalBoton?: string;
  contactoTitulo?: string;
  contactoTexto?: string;
  pieLema?: string;
}

export interface SeccionesConfig {
  mostrarFranja?: boolean;
  mostrarSobre?: boolean;
  mostrarServicios?: boolean;
  mostrarTarifas?: boolean;
  mostrarGaleria?: boolean;
  mostrarProceso?: boolean;
  mostrarTestimonios?: boolean;
  mostrarFaq?: boolean;
  mostrarCtaFinal?: boolean;
  mostrarContacto?: boolean;
  mostrarFlotante?: boolean;
}

export interface Cliente {
  id: string;
  slug: string;
  placeId: string;
  modo: 'demo' | 'prod';
  identidad: {
    nombre: string;
    nombreOriginal: string;
    fueLimpiado: boolean;
    categoria: string;
    sector?: SectorId;
    subnicho: Subnicho;
    campana?: string;
  };
  ubicacion: {
    municipio: string;
    provincia: string;
    municipioUsadoFallback: boolean;
    direccion: string;
    codigoPostal: string;
    urlMaps: string;
  };
  contacto: {
    metodoPrincipal: MetodoContacto;
    telefono: string;
    esMovil: boolean;
    webExistente?: string;
    email: string;
    textoBoton: string;
    mostrarFlotante: boolean;
    whatsapp: {
      numero: string;
      mensajeInicial: string;
    };
    instagram: {
      usuario: string;
      url: string;
    };
  };
  reputacion: {
    puntuacion: number;
    resenas: number;
  };
  horario: string[];
  tema: {
    paletaId: PaletaId;
    variante?: VarianteId;
    tipografiaId?: TipografiaId;
    estiloBorde?: EstiloBordeId;
    texturaFondo?: TexturaFondoId;
    densidad?: DensidadId;
    acentoPersonalizado?: string;
  };
  contenido?: ContenidoEditable;
  secciones?: SeccionesConfig;
  legal: {
    razonSocial: string;
    identificadorFiscal: string;
  };
  seo: {
    titulo?: string;
    dominio: string;
    descripcion: string;
  };
  assets: {
    heroFile?: string;
    secundariaFile?: string;
    hero: string;
    secundaria?: string;
    og: string;
  };
}

export interface ClientesBundle {
  generadoEn: string;
  resumen: {
    filasEntrada: number;
    totalUnicos: number;
    duplicadosOmitidos: number;
    conWebDetectados?: number;
    conWebOmitidos?: number;
    moviles: number;
    fijos: number;
    municipiosFallback: number;
    nombresLimpiados: number;
  };
  clientes: Cliente[];
}

export interface ClienteOverride {
  // Identidad / contacto / ubicación rápida
  nombre?: string;
  categoria?: string;
  municipio?: string;
  provincia?: string;
  telefono?: string;
  urlMaps?: string;
  instagramUrl?: string;
  instagramUsuario?: string;
  // Legal / SEO / horario
  razonSocial: string;
  identificadorFiscal: string;
  direccion: string;
  codigoPostal: string;
  email: string;
  horario: string;
  dominio: string;
  seoTitulo?: string;
  seoDescripcion?: string;
  // Diseño
  paletaId?: PaletaId;
  variante?: VarianteId;
  tipografiaId?: TipografiaId;
  estiloBorde?: EstiloBordeId;
  texturaFondo?: TexturaFondoId;
  densidad?: DensidadId;
  acentoPersonalizado?: string;
  // Contenido y secciones editables
  contenido?: ContenidoEditable;
  secciones?: SeccionesConfig;
  // Imágenes
  heroFile?: string;
  secundariaFile?: string;
  fotoHeroDataUrl?: string;
  fotoSecDataUrl?: string;
  fotoOgDataUrl?: string;
}

export const ETIQUETAS_SECTOR: Record<SectorId, string> = {
  negocio: 'Marca / General',
  peluqueria: 'Estudio / Estética',
  reformas: 'Proyectos / Oficios',
  talleres: 'Técnico / Motor',
  hosteleria: 'Hostelería / Carta',
  salud: 'Salud / Bienestar',
};

export const ETIQUETAS_SUBNICHO: Record<Subnicho, string> = {
  general: 'General',
  mecanica: 'Mecánica',
  'chapa-pintura': 'Chapa y pintura',
  motos: 'Motos',
  camiones: 'Camiones',
  peluqueria: 'Peluquería',
  barberia: 'Barbería',
  estetica: 'Estética',
  reformas: 'Reformas',
  fontaneria: 'Fontanería',
  electricidad: 'Electricidad',
  restaurante: 'Restaurante',
  cafeteria: 'Cafetería',
  bar: 'Bar y tapas',
  clinica: 'Clínica',
  fisioterapia: 'Fisioterapia',
  dentista: 'Dentista',
  gimnasio: 'Gimnasio',
};

export const ETIQUETAS_VARIANTE: Record<VarianteId, string> = {
  editorial: 'Editorial',
  'taller-directo': 'Dossier',
  'bento-tecnico': 'Bento oscuro',
  'impacto-split': 'Portada full',
};
