/**
 * Textos legales sensibles al canal de contacto + Política de cookies.
 */
import { escaparHtml } from './seo.mjs';
import { resolverContacto } from './validar-datos.mjs';

export function generarAvisoLegal(cliente, modo = 'demo') {
  const titular = modo === 'prod' ? cliente.legal.razonSocial : '[Razón social / Nombre fiscal pendiente]';
  const nif = modo === 'prod' ? cliente.legal.identificadorFiscal : '[CIF/NIF pendiente de confirmación]';
  const direccion =
    modo === 'prod'
      ? cliente.ubicacion.direccion
      : `${cliente.ubicacion.municipio} (${cliente.ubicacion.provincia})`;
  const email = modo === 'prod' ? cliente.contacto.email : '[Correo oficial pendiente]';

  return `
    <h1>Aviso legal</h1>
    <p>En cumplimiento del artículo 10 de la Ley 34/2002 (LSSI-CE), se exponen los datos identificativos del titular de <strong>${escaparHtml(cliente.identidad.nombre)}</strong>.</p>
    <h2>Datos identificativos</h2>
    <ul>
      <li><strong>Titular:</strong> ${escaparHtml(titular)}</li>
      <li><strong>CIF / NIF:</strong> ${escaparHtml(nif)}</li>
      <li><strong>Ubicación:</strong> ${escaparHtml(direccion)}</li>
      <li><strong>Teléfono:</strong> ${escaparHtml(cliente.contacto.telefono || 'Pendiente')}</li>
      <li><strong>Correo electrónico:</strong> ${escaparHtml(email)}</li>
    </ul>
    <h2>Propiedad y responsabilidad</h2>
    <p>Los textos, fotografías definitivas y marcas mostradas pertenecen a sus legítimos titulares. El sitio tiene finalidad meramente informativa y de atención al cliente.</p>
    ${modo === 'demo' ? '<p class="nota-demo">Nota de boceto: Esta vista es una maqueta privada (noindex). Antes de publicar en su dominio propio se sustituyen estos marcadores por los datos fiscales verificados del negocio.</p>' : ''}
  `;
}

export function generarPoliticaPrivacidad(cliente, modo = 'demo') {
  const contacto = resolverContacto(cliente);
  const responsable = modo === 'prod' ? cliente.legal.razonSocial : cliente.identidad.nombre;

  let bloqueCanal =
    '<p>El contacto se realiza directamente mediante llamada telefónica al número publicado por el negocio. Este sitio estático no incluye formularios ni almacena datos personales en servidores propios.</p>';
  if (contacto.metodo === 'whatsapp') {
    bloqueCanal =
      '<p>Al pulsar el botón de contacto serás redirigido a WhatsApp (Meta Platforms), servicio regido por sus propias condiciones y política de privacidad. Esta web estática no almacena ni intercepta el contenido de las conversaciones.</p>';
  } else if (contacto.metodo === 'instagram') {
    bloqueCanal =
      '<p>Al pulsar el botón de contacto serás redirigido al perfil oficial en Instagram (Meta Platforms), regido por sus propias condiciones y política de privacidad.</p>';
  }

  return `
    <h1>Política de privacidad</h1>
    <p>El responsable del tratamiento de los datos de contacto es <strong>${escaparHtml(responsable)}</strong>.</p>
    <h2>Canal de comunicación</h2>
    ${bloqueCanal}
    <h2>Cookies y analítica</h2>
    <p>Este sitio web no instala cookies publicitarias, de rastreo ni herramientas de analítica de terceros. Consulta la <a href="./cookies.html">Política de cookies</a> para más detalle.</p>
    <h2>Derechos</h2>
    <p>Puedes ejercer tus derechos de acceso, rectificación o supresión comunicándote directamente por los canales indicados en el Aviso legal.</p>
  `;
}

export function generarPoliticaCookies(cliente) {
  return `
    <h1>Política de cookies</h1>
    <p>El sitio web de <strong>${escaparHtml(cliente.identidad.nombre)}</strong> es una página estática informativa que <strong>no utiliza cookies publicitarias, de perfilado ni analítica de terceros</strong>.</p>
    <h2>¿Por qué no aparece un banner de consentimiento?</h2>
    <p>Al no almacenar cookies no esenciales ni trackers de seguimiento en el navegador del visitante, no es necesario recabar consentimiento previo conforme a las guías de la AEPD sobre cookies estrictamente exentas.</p>
    <h2>Enlaces externos</h2>
    <p>Si decides abrir servicios externos enlazados desde esta página (como Google Maps, WhatsApp o redes sociales), dichas plataformas aplicarán sus propias políticas de cookies en sus respectivos dominios.</p>
  `;
}
