/**
 * Optimizador de imágenes del cliente en navegador (Canvas → JPEG <200 KB).
 * También convierte DataURLs a Uint8Array para empaquetarlas en el .zip de producción.
 */

export async function optimizarImagenCliente(
  archivo: File,
  opciones: { maxAncho?: number; maxAlto?: number; exactoOg?: boolean; calidad?: number } = {},
): Promise<{ dataUrl: string; kb: number; ancho: number; alto: number }> {
  const { maxAncho = 1200, maxAlto = 900, exactoOg = false, calidad = 0.82 } = opciones;

  const bitmapUrl = URL.createObjectURL(archivo);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      el.src = bitmapUrl;
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas no disponible en este navegador.');

    let destinoW = img.naturalWidth;
    let destinoH = img.naturalHeight;

    if (exactoOg) {
      // Recorte centrado exacto 1200x630 para tarjeta OG de WhatsApp
      canvas.width = 1200;
      canvas.height = 630;
      const ratioImg = img.naturalWidth / img.naturalHeight;
      const ratioOg = 1200 / 630;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (ratioImg > ratioOg) {
        sw = img.naturalHeight * ratioOg;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / ratioOg;
        sy = (img.naturalHeight - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 1200, 630);
      destinoW = 1200;
      destinoH = 630;
    } else {
      const escala = Math.min(1, maxAncho / img.naturalWidth, maxAlto / img.naturalHeight);
      destinoW = Math.max(1, Math.round(img.naturalWidth * escala));
      destinoH = Math.max(1, Math.round(img.naturalHeight * escala));
      canvas.width = destinoW;
      canvas.height = destinoH;
      ctx.drawImage(img, 0, 0, destinoW, destinoH);
    }

    let q = calidad;
    let dataUrl = canvas.toDataURL('image/jpeg', q);
    // Bajar calidad progresivamente si pasa de 240 KB
    while (dataUrl.length * 0.75 > 240 * 1024 && q > 0.52) {
      q -= 0.08;
      dataUrl = canvas.toDataURL('image/jpeg', q);
    }

    return {
      dataUrl,
      kb: Math.round((dataUrl.length * 0.75) / 1024),
      ancho: destinoW,
      alto: destinoH,
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export function dataUrlABytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}
