/**
 * Validador canónico estricto v3 para modo demo y producción (multi-nicho).
 */

const METODOS_VALIDOS = new Set(['whatsapp', 'telefono', 'instagram']);
const VARIANTES_VALIDAS = new Set(['editorial', 'taller-directo', 'bento-tecnico', 'impacto-split']);
const SECTORES_VALIDOS = new Set(['talleres', 'peluqueria', 'reformas', 'negocio', 'hosteleria', 'salud']);

const HUELLAS_DEMO = [
  'tu cabello, tu identidad',
  'una vision consciente',
  'calle de la font',
  'estudio kaze',
  'peluqueria marta',
  'lorem ipsum',
  'ejemplo.com',
];

function contienePlaceholder(valor = '') {
  const v = String(valor).toLowerCase();
  if (!v.trim()) return false;
  if (v.includes('...') || v.includes('xxx') || v.includes('pendiente')) return true;
  return HUELLAS_DEMO.some((h) => v.includes(h));
}

export function esUrlInstagramValida(url = '') {
  const limpia = String(url).trim();
  if (!limpia || limpia.includes('...') || limpia.includes(' ')) return false;
  try {
    const parsed = new URL(limpia);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.replace(/^www\./, '');
    if (host !== 'instagram.com') return false;
    const path = parsed.pathname.replace(/^\/+|\/+$/g, '');
    return /^[a-zA-Z0-9._]{2,30}$/.test(path);
  } catch {
    return false;
  }
}

export function resolverContacto(cliente) {
  const metodo = METODOS_VALIDOS.has(cliente?.contacto?.metodoPrincipal)
    ? cliente.contacto.metodoPrincipal
    : 'telefono';
  const tel = String(cliente?.contacto?.telefono || '').trim();
  const telHref = tel ? `tel:${tel.replace(/[^\d+]/g, '')}` : '';
  const waNum = String(cliente?.contacto?.whatsapp?.numero || '').replace(/\D/g, '');
  const waMsg = encodeURIComponent(
    cliente?.contacto?.whatsapp?.mensajeInicial ||
      `Hola, quería información sobre ${cliente?.identidad?.nombre || 'vuestros servicios'}.`,
  );
  const waHref = waNum ? `https://wa.me/${waNum}?text=${waMsg}` : '';
  const igUrl = String(cliente?.contacto?.instagram?.url || '').trim();

  if (metodo === 'whatsapp' && waHref) {
    return { metodo: 'whatsapp', href: waHref, esExterno: true, etiqueta: 'WhatsApp' };
  }
  if (metodo === 'instagram' && esUrlInstagramValida(igUrl)) {
    return { metodo: 'instagram', href: igUrl, esExterno: true, etiqueta: 'Instagram' };
  }
  return { metodo: 'telefono', href: telHref, esExterno: false, etiqueta: 'Teléfono' };
}

export function validarCliente(cliente, modo = cliente?.modo || 'demo') {
  const errores = [];
  const avisos = [];

  if (!cliente || typeof cliente !== 'object') {
    return { valido: false, errores: ['Registro de sitio inválido o vacío.'], avisos };
  }

  if (!cliente.id || !cliente.slug) {
    errores.push('Falta id o slug determinista.');
  }

  const nombre = String(cliente.identidad?.nombre || '').trim();
  if (!nombre) {
    errores.push('identidad.nombre es obligatorio.');
  } else if (contienePlaceholder(nombre)) {
    errores.push(`identidad.nombre contiene texto placeholder: "${nombre}".`);
  }

  const sector = cliente.identidad?.sector || 'talleres';
  if (!SECTORES_VALIDOS.has(sector)) {
    errores.push(`identidad.sector inválido ("${sector}").`);
  }

  const variante = cliente.tema?.variante || 'editorial';
  if (!VARIANTES_VALIDAS.has(variante)) {
    errores.push(`tema.variante inválida ("${variante}").`);
  }

  const metodo = cliente.contacto?.metodoPrincipal;
  if (!METODOS_VALIDOS.has(metodo)) {
    errores.push(`contacto.metodoPrincipal inválido ("${metodo}").`);
  }

  const tel = String(cliente.contacto?.telefono || '').trim();
  const waNumero = String(cliente.contacto?.whatsapp?.numero || '').replace(/\D/g, '');
  const igUrl = String(cliente.contacto?.instagram?.url || '').trim();

  if (metodo === 'whatsapp' && (!waNumero || waNumero.length < 9)) {
    errores.push('metodoPrincipal es "whatsapp" pero contacto.whatsapp.numero es inválido.');
  } else if (metodo === 'telefono' && !tel) {
    errores.push('metodoPrincipal es "telefono" pero contacto.telefono está vacío.');
  } else if (metodo === 'instagram' && !esUrlInstagramValida(igUrl)) {
    errores.push('metodoPrincipal es "instagram" pero contacto.instagram.url no es válida.');
  }

  if (contienePlaceholder(cliente.seo?.descripcion || '')) {
    errores.push('seo.descripcion contiene texto residual de plantilla demo.');
  }

  if (cliente.ubicacion?.municipioUsadoFallback) {
    avisos.push(`Municipio vacío en CSV: se usa provincia "${cliente.ubicacion.provincia}".`);
  }

  if (modo === 'prod') {
    if (!String(cliente.legal?.razonSocial || '').trim()) errores.push('Modo prod requiere legal.razonSocial.');
    if (!String(cliente.legal?.identificadorFiscal || '').trim()) errores.push('Modo prod requiere legal.identificadorFiscal.');
    if (!String(cliente.ubicacion?.direccion || '').trim()) errores.push('Modo prod requiere ubicacion.direccion.');
    if (!String(cliente.contacto?.email || '').includes('@')) errores.push('Modo prod requiere contacto.email real.');
    if (!Array.isArray(cliente.horario) || cliente.horario.length === 0) errores.push('Modo prod requiere horario real.');
    if (!String(cliente.seo?.dominio || '').startsWith('https://')) errores.push('Modo prod requiere seo.dominio con https://.');
  } else if (contienePlaceholder(cliente.legal?.identificadorFiscal || '')) {
    errores.push('No uses CIF/NIF placeholder en modo borrador.');
  }

  return { valido: errores.length === 0, errores, avisos };
}

