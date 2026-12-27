/**
 * Sistema de diseño: 10 paletas WCAG AA (claras, cálidas y oscuras),
 * 6 pares tipográficos, 3 radios de borde, texturas de fondo, densidad
 * y color de acento personalizado con contraste automático WCAG.
 * Cero dependencias. Node 18+ ESM isomórfico.
 */

export const PALETAS = {
  'acero-azul': {
    id: 'acero-azul',
    nombre: 'Acero y Azul',
    esOscura: false,
    fondo: '#F8FAFC',
    superficie: '#FFFFFF',
    superficieAlt: '#F1F5F9',
    borde: '#E2E8F0',
    primario: '#0F172A',
    acento: '#1D4ED8',
    acentoHover: '#1E40AF',
    texto: '#0F172A',
    textoSecundario: '#475569',
    textoSobrePrimario: '#F8FAFC',
    textoSobreAcento: '#FFFFFF',
  },
  'grafito-ambar': {
    id: 'grafito-ambar',
    nombre: 'Grafito y Ámbar',
    esOscura: false,
    fondo: '#F7F7F5',
    superficie: '#FFFFFF',
    superficieAlt: '#EFEFEA',
    borde: '#E5E5DF',
    primario: '#18181B',
    acento: '#B45309',
    acentoHover: '#92400E',
    texto: '#18181B',
    textoSecundario: '#52525B',
    textoSobrePrimario: '#FAFAFA',
    textoSobreAcento: '#FFFFFF',
  },
  'pizarra-esmeralda': {
    id: 'pizarra-esmeralda',
    nombre: 'Pizarra y Esmeralda',
    esOscura: false,
    fondo: '#F6F8F7',
    superficie: '#FFFFFF',
    superficieAlt: '#EBF0EE',
    borde: '#DCE3DF',
    primario: '#111816',
    acento: '#047857',
    acentoHover: '#065F46',
    texto: '#111816',
    textoSecundario: '#475551',
    textoSobrePrimario: '#F6F8F7',
    textoSobreAcento: '#FFFFFF',
  },
  'tinta-carmesi': {
    id: 'tinta-carmesi',
    nombre: 'Tinta y Carmesí',
    esOscura: false,
    fondo: '#F8F7F7',
    superficie: '#FFFFFF',
    superficieAlt: '#F0EDED',
    borde: '#E5E1E1',
    primario: '#171414',
    acento: '#B91C1C',
    acentoHover: '#991B1B',
    texto: '#171414',
    textoSecundario: '#524B4B',
    textoSobrePrimario: '#FAF8F8',
    textoSobreAcento: '#FFFFFF',
  },
  'noche-cobalto': {
    id: 'noche-cobalto',
    nombre: 'Noche y Cobalto',
    esOscura: false,
    fondo: '#F5F7FB',
    superficie: '#FFFFFF',
    superficieAlt: '#E8EEF8',
    borde: '#DCE3F0',
    primario: '#0B1220',
    acento: '#1E40AF',
    acentoHover: '#1E3A8A',
    texto: '#0B1220',
    textoSecundario: '#42516B',
    textoSobrePrimario: '#F5F7FB',
    textoSobreAcento: '#FFFFFF',
  },
  'piedra-oliva': {
    id: 'piedra-oliva',
    nombre: 'Piedra y Oliva',
    esOscura: false,
    fondo: '#F7F7F4',
    superficie: '#FFFFFF',
    superficieAlt: '#EEEEE7',
    borde: '#E2E2DA',
    primario: '#1A1C16',
    acento: '#3F6212',
    acentoHover: '#365314',
    texto: '#1A1C16',
    textoSecundario: '#4D5244',
    textoSobrePrimario: '#F7F7F4',
    textoSobreAcento: '#FFFFFF',
  },
  'marfil-terracota': {
    id: 'marfil-terracota',
    nombre: 'Marfil y Terracota',
    esOscura: false,
    fondo: '#FAF6F1',
    superficie: '#FFFFFF',
    superficieAlt: '#F2EBE2',
    borde: '#E6DDD1',
    primario: '#1C1917',
    acento: '#C2410C',
    acentoHover: '#9A3412',
    texto: '#1C1917',
    textoSecundario: '#57534E',
    textoSobrePrimario: '#FAF6F1',
    textoSobreAcento: '#FFFFFF',
  },
  'estudio-violeta': {
    id: 'estudio-violeta',
    nombre: 'Estudio y Violeta',
    esOscura: false,
    fondo: '#F7F6FC',
    superficie: '#FFFFFF',
    superficieAlt: '#ECE9F8',
    borde: '#DDD8EE',
    primario: '#18132B',
    acento: '#6D28D9',
    acentoHover: '#5B21B6',
    texto: '#18132B',
    textoSecundario: '#4C4663',
    textoSobrePrimario: '#F7F6FC',
    textoSobreAcento: '#FFFFFF',
  },
  'obsidiana-lima': {
    id: 'obsidiana-lima',
    nombre: 'Obsidiana y Lima',
    esOscura: true,
    fondo: '#09090B',
    superficie: '#121216',
    superficieAlt: '#1A1A20',
    borde: '#27272E',
    primario: '#050507',
    acento: '#A3E635',
    acentoHover: '#84CC16',
    texto: '#F4F4F5',
    textoSecundario: '#A1A1AA',
    textoSobrePrimario: '#F4F4F5',
    textoSobreAcento: '#09090B',
  },
  'medianoche-cian': {
    id: 'medianoche-cian',
    nombre: 'Medianoche y Cian',
    esOscura: true,
    fondo: '#07111F',
    superficie: '#0D1B2E',
    superficieAlt: '#13253D',
    borde: '#1F3552',
    primario: '#040A14',
    acento: '#38BDF8',
    acentoHover: '#0EA5E9',
    texto: '#F1F5F9',
    textoSecundario: '#94A3B8',
    textoSobrePrimario: '#F1F5F9',
    textoSobreAcento: '#07111F',
  },
};

export const TIPOGRAFIAS = {
  'jakarta-dm': {
    id: 'jakarta-dm',
    nombre: 'Jakarta + DM Sans',
    descripcion: 'Moderna, limpia y equilibrada',
    titulo: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    cuerpo: "'DM Sans', system-ui, -apple-system, sans-serif",
    googleQuery: 'family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800',
  },
  'fraunces-dm': {
    id: 'fraunces-dm',
    nombre: 'Fraunces + DM Sans',
    descripcion: 'Editorial con serif de carácter',
    titulo: "'Fraunces', Georgia, serif",
    cuerpo: "'DM Sans', system-ui, -apple-system, sans-serif",
    googleQuery: 'family=DM+Sans:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,600;9..144,700',
  },
  'archivo-manrope': {
    id: 'archivo-manrope',
    nombre: 'Archivo + Manrope',
    descripcion: 'Técnica, firme e industrial',
    titulo: "'Archivo', system-ui, -apple-system, sans-serif",
    cuerpo: "'Manrope', system-ui, -apple-system, sans-serif",
    googleQuery: 'family=Archivo:wght@600;700;800&family=Manrope:wght@400;500;600;700',
  },
  'lora-public': {
    id: 'lora-public',
    nombre: 'Lora + Public Sans',
    descripcion: 'Clásica, serena e institucional',
    titulo: "'Lora', Georgia, serif",
    cuerpo: "'Public Sans', system-ui, -apple-system, sans-serif",
    googleQuery: 'family=Lora:wght@600;700&family=Public+Sans:wght@400;500;600;700',
  },
  'space-inter': {
    id: 'space-inter',
    nombre: 'Bricolage + DM Sans',
    descripcion: 'Moderna, legible y con carácter propio',
    titulo: "'Bricolage Grotesque', system-ui, -apple-system, sans-serif",
    cuerpo: "'DM Sans', system-ui, -apple-system, sans-serif",
    googleQuery: 'family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=DM+Sans:wght@400;500;600;700',
  },
  'syne-dm': {
    id: 'syne-dm',
    nombre: 'Syne + DM Sans',
    descripcion: 'Expresiva, geométrica y llamativa',
    titulo: "'Syne', system-ui, -apple-system, sans-serif",
    cuerpo: "'DM Sans', system-ui, -apple-system, sans-serif",
    googleQuery: 'family=DM+Sans:wght@400;500;600;700&family=Syne:wght@600;700;800',
  },
};

export const ESTILOS_BORDE = {
  recto: { id: 'recto', nombre: 'Recto', radio: '4px', radioSm: '2px', radioBtn: '2px' },
  suave: { id: 'suave', nombre: 'Suave', radio: '12px', radioSm: '8px', radioBtn: '7px' },
  redondeado: { id: 'redondeado', nombre: 'Redondeado', radio: '20px', radioSm: '14px', radioBtn: '999px' },
};

export const TEXTURAS_FONDO = {
  lisa: { id: 'lisa', nombre: 'Lisa' },
  rejilla: { id: 'rejilla', nombre: 'Rejilla' },
  puntos: { id: 'puntos', nombre: 'Puntos' },
  atmosfera: { id: 'atmosfera', nombre: 'Atmósfera' },
};

export const DENSIDADES = {
  compacta: { id: 'compacta', nombre: 'Compacta', seccionPy: '3.25rem', gapGrid: '1rem' },
  equilibrada: { id: 'equilibrada', nombre: 'Media', seccionPy: '4.5rem', gapGrid: '1.35rem' },
  amplia: { id: 'amplia', nombre: 'Amplia', seccionPy: '5.75rem', gapGrid: '1.75rem' },
};

export function esHexValido(valor = '') {
  return /^#[0-9a-fA-F]{6}$/.test(String(valor).trim());
}

function hexARgb(hex) {
  const limpio = String(hex).replace('#', '').trim();
  const num = parseInt(limpio, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbAHex(r, g, b) {
  const c = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

export function oscurecerHex(hex, factor = 0.84) {
  if (!esHexValido(hex)) return hex;
  const [r, g, b] = hexARgb(hex);
  return rgbAHex(r * factor, g * factor, b * factor);
}

function canalALuminancia(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function luminanciaRelativa(hex) {
  const [r, g, b] = hexARgb(hex);
  return 0.2126 * canalALuminancia(r) + 0.7152 * canalALuminancia(g) + 0.0722 * canalALuminancia(b);
}

export function ratioContraste(hexA, hexB) {
  const l1 = luminanciaRelativa(hexA);
  const l2 = luminanciaRelativa(hexB);
  const clara = Math.max(l1, l2);
  const oscura = Math.min(l1, l2);
  return (clara + 0.05) / (oscura + 0.05);
}

export function textoContrasteSobre(hexFondo) {
  if (!esHexValido(hexFondo)) return '#FFFFFF';
  return ratioContraste('#FFFFFF', hexFondo) >= ratioContraste('#0F172A', hexFondo)
    ? '#FFFFFF'
    : '#0F172A';
}

export function obtenerPaleta(paletaId, acentoPersonalizado = '') {
  const base = PALETAS[paletaId] || PALETAS['acero-azul'];
  const acento = esHexValido(acentoPersonalizado) ? acentoPersonalizado.toUpperCase() : '';
  if (!acento) return base;
  const acentoHover = oscurecerHex(acento, 0.82);
  return {
    ...base,
    acento,
    acentoHover,
    textoSobreAcento: textoContrasteSobre(acento),
  };
}

export function obtenerTipografia(tipografiaId) {
  return TIPOGRAFIAS[tipografiaId] || TIPOGRAFIAS['jakarta-dm'];
}

export function obtenerEstiloBorde(estiloBorde) {
  return ESTILOS_BORDE[estiloBorde] || ESTILOS_BORDE.suave;
}

export function obtenerTextura(texturaId) {
  return TEXTURAS_FONDO[texturaId] || TEXTURAS_FONDO.atmosfera;
}

export function obtenerDensidad(densidadId) {
  return DENSIDADES[densidadId] || DENSIDADES.equilibrada;
}

export function auditarPaleta(paleta) {
  const pares = [
    { nombre: 'Texto sobre fondo', fg: paleta.texto, bg: paleta.fondo, minimo: 4.5 },
    { nombre: 'Texto secundario sobre superficie', fg: paleta.textoSecundario, bg: paleta.superficie, minimo: 4.5 },
    { nombre: 'Texto sobre primario (footer)', fg: paleta.textoSobrePrimario, bg: paleta.primario, minimo: 4.5 },
    { nombre: 'Texto sobre acento (CTA)', fg: paleta.textoSobreAcento, bg: paleta.acento, minimo: 4.5 },
    { nombre: 'Texto sobre acento hover', fg: paleta.textoSobreAcento, bg: paleta.acentoHover, minimo: 4.5 },
    { nombre: 'Acento sobre fondo (etiquetas)', fg: paleta.acento, bg: paleta.fondo, minimo: 4.5 },
    { nombre: 'Acento sobre superficie (iconos/enlaces)', fg: paleta.acento, bg: paleta.superficie, minimo: 4.5 },
  ];
  return pares.map((p) => {
    const ratio = Number(ratioContraste(p.fg, p.bg).toFixed(2));
    return { ...p, ratio, cumpleAA: ratio >= p.minimo };
  });
}
