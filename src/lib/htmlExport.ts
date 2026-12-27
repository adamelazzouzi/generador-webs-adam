import type { Cliente, ClienteOverride, PaletaId, VarianteId } from '../types';

export function validarModoProd(cliente: Cliente, override?: ClienteOverride): string[] {
  const errores: string[] = [];
  const telefono = override?.telefono?.trim() || cliente.contacto.telefono;
  const email = override?.email?.trim() || cliente.contacto.email;
  const direccion = override?.direccion?.trim() || cliente.ubicacion.direccion;
  const razonSocial = override?.razonSocial?.trim() || cliente.legal.razonSocial;
  const nif = override?.identificadorFiscal?.trim() || cliente.legal.identificadorFiscal;
  const dominio = override?.dominio?.trim() || cliente.seo.dominio;
  const horario = override?.horario?.trim() || cliente.horario.join('\n');

  if (!razonSocial) errores.push('Falta razón social o titular legal.');
  if (!nif) errores.push('Falta CIF / NIF.');
  if (!direccion) errores.push('Falta dirección completa.');
  if (!email || !email.includes('@')) errores.push('Falta email válido.');
  if (!horario) errores.push('Falta horario.');
  if (!dominio || !dominio.startsWith('https://')) errores.push('Falta dominio con https://.');
  if (!telefono) errores.push('Falta teléfono.');
  return errores;
}

export function construirOverrideJson(
  cliente: Cliente,
  override: ClienteOverride,
  paletaId: PaletaId,
  variante: VarianteId,
) {
  return {
    modo: 'prod',
    tema: {
      paletaId,
      variante,
      tipografiaId: override.tipografiaId || cliente.tema.tipografiaId || 'jakarta-dm',
      estiloBorde: override.estiloBorde || cliente.tema.estiloBorde || 'suave',
      acentoPersonalizado: override.acentoPersonalizado || cliente.tema.acentoPersonalizado || '',
    },
    ubicacion: {
      direccion: override.direccion.trim(),
      codigoPostal: override.codigoPostal.trim(),
    },
    contacto: {
      email: override.email.trim(),
    },
    horario: override.horario
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean),
    legal: {
      razonSocial: override.razonSocial.trim(),
      identificadorFiscal: override.identificadorFiscal.trim(),
    },
    seo: {
      titulo: override.seoTitulo?.trim() || cliente.seo.titulo || '',
      descripcion: override.seoDescripcion?.trim() || cliente.seo.descripcion,
      dominio: override.dominio.trim().replace(/\/$/, ''),
    },
    contenido: override.contenido || cliente.contenido,
    secciones: override.secciones || cliente.secciones,
    actualizadoEn: new Date().toISOString(),
    idOrigen: cliente.id,
  };
}

export function construirSitioExportJson(sitio: Cliente) {
  return {
    formato: 'webgen-sitio-v1',
    exportadoEn: new Date().toISOString(),
    sitio,
  };
}

export function descargarBlob(nombre: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function descargarArchivo(nombre: string, contenido: string, mime = 'text/plain;charset=utf-8') {
  descargarBlob(nombre, new Blob([contenido], { type: mime }));
}
