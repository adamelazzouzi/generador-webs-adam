/**
 * Empaquetador ZIP estándar (Store / sin compresión) en navegador, cero dependencias.
 * Compatible con Windows Explorer, macOS Finder, Termux unzip y Cloudflare Pages.
 */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export interface ZipEntryInput {
  ruta: string;
  contenido: string | Uint8Array;
}

export function construirZipBlob(entradas: ZipEntryInput[]): Blob {
  const encoder = new TextEncoder();
  const partesLocales: Uint8Array[] = [];
  const partesCentrales: Uint8Array[] = [];
  let offset = 0;

  for (const entrada of entradas) {
    const nombreBytes = encoder.encode(entrada.ruta.replace(/^\/+/, ''));
    const dataBytes = typeof entrada.contenido === 'string' ? encoder.encode(entrada.contenido) : entrada.contenido;
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    // Cabecera local (30 bytes + nombre)
    const localHeader = new Uint8Array(30 + nombreBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true); // version needed
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // method: store
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nombreBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nombreBytes, 30);

    partesLocales.push(localHeader, dataBytes);

    // Directorio central (46 bytes + nombre)
    const centralHeader = new Uint8Array(46 + nombreBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true); // UTF-8
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nombreBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nombreBytes, 46);

    partesCentrales.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  let sizeCentral = 0;
  for (const c of partesCentrales) sizeCentral += c.length;

  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entradas.length, true);
  ev.setUint16(10, entradas.length, true);
  ev.setUint32(12, sizeCentral, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const blobParts: BlobPart[] = [
    ...partesLocales.map((u) => new Uint8Array(u)),
    ...partesCentrales.map((u) => new Uint8Array(u)),
    new Uint8Array(endRecord),
  ];

  return new Blob(blobParts, { type: 'application/zip' });
}
