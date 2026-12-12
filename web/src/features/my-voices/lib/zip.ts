/**
 * Crea un .zip SIN comprimir (método "store").
 *
 * Por qué a mano y no con una librería: los WAV apenas se comprimen (el audio
 * ya es "ruido" para un compresor), así que basta con EMPAQUETAR, y eso son
 * ~60 líneas frente a añadir una dependencia.
 *
 * Formato ZIP, simplificado: por cada fichero, una cabecera local + sus datos;
 * al final, un "directorio central" (índice con dónde empieza cada fichero) y
 * un registro de cierre que dice dónde empieza ese índice.
 * Especificación: https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT
 */

export interface ZipEntry {
  /** Ruta dentro del zip, con "/" (p. ej. "wavs/0001.wav"). Solo ASCII. */
  name: string;
  data: Uint8Array;
}

/** Tabla del CRC-32 (la suma de control que el ZIP exige por fichero), calculada una vez. */
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Escribe enteros en little-endian (el orden de bytes del ZIP) sobre un buffer nuevo. */
function header(size: number, fill: (view: DataView) => void): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(size);
  fill(new DataView(bytes.buffer));
  return bytes;
}

export function createZip(entries: ZipEntry[]): Blob {
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const index: Uint8Array<ArrayBuffer>[] = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBytes = new TextEncoder().encode(name);
    const crc = crc32(data);
    // Campos comunes a la cabecera local y a la del índice: versión 2.0,
    // sin flags, método 0 (store), fecha/hora 0, CRC y tamaños.
    const common = (v: DataView, at: number) => {
      v.setUint16(at, 20, true);
      v.setUint32(at + 6, 0, true);
      v.setUint32(at + 10, crc, true);
      v.setUint32(at + 14, data.length, true);
      v.setUint32(at + 18, data.length, true);
      v.setUint16(at + 22, nameBytes.length, true);
    };

    parts.push(
      header(30, (v) => {
        v.setUint32(0, 0x04034b50, true); // firma "PK\3\4"
        common(v, 4);
      }),
      nameBytes,
      new Uint8Array(data),
    );
    index.push(
      header(46, (v) => {
        v.setUint32(0, 0x02014b50, true); // firma "PK\1\2"
        v.setUint16(4, 20, true); // versión que lo creó
        common(v, 6);
        v.setUint32(42, offset, true); // dónde empieza su cabecera local
      }),
      nameBytes,
    );
    offset += 30 + nameBytes.length + data.length;
  }

  const indexSize = index.reduce((sum, part) => sum + part.length, 0);
  const end = header(22, (v) => {
    v.setUint32(0, 0x06054b50, true); // firma "PK\5\6"
    v.setUint16(8, entries.length, true);
    v.setUint16(10, entries.length, true);
    v.setUint32(12, indexSize, true);
    v.setUint32(16, offset, true);
  });
  return new Blob([...parts, ...index, end], { type: "application/zip" });
}

/**
 * Lee un .zip SIN comprimir (como los que crea `createZip`) y devuelve cada
 * fichero como un Blob. `Blob.slice` no copia los datos: es una "ventana" al
 * fichero original, así un modelo de 60 MB no se duplica en memoria.
 *
 * Se lee del final hacia atrás, como manda el formato: el registro de cierre
 * dice dónde está el índice, y el índice dónde está cada fichero.
 */
export async function readZip(zip: Blob): Promise<Map<string, Blob>> {
  const view = async (start: number, length: number) =>
    new DataView(await zip.slice(start, start + length).arrayBuffer());

  // El registro de cierre son los 22 últimos bytes (no escribimos comentario final).
  const notZip = new Error("El fichero no es un .zip válido.");
  if (zip.size < 22) throw notZip;
  const end = await view(zip.size - 22, 22);
  if (end.getUint32(0, true) !== 0x06054b50) throw notZip;
  const count = end.getUint16(10, true);
  const indexSize = end.getUint32(12, true);
  const index = await view(end.getUint32(16, true), indexSize);

  const files = new Map<string, Blob>();
  let at = 0;
  for (let i = 0; i < count; i++) {
    if (index.getUint32(at, true) !== 0x02014b50) throw new Error("El índice del .zip está dañado.");
    const method = index.getUint16(at + 10, true);
    const size = index.getUint32(at + 20, true);
    const nameLength = index.getUint16(at + 28, true);
    const extraLength = index.getUint16(at + 30, true);
    const commentLength = index.getUint16(at + 32, true);
    const localOffset = index.getUint32(at + 42, true);
    const name = new TextDecoder().decode(new Uint8Array(index.buffer, index.byteOffset + at + 46, nameLength));
    if (method !== 0) throw new Error("El .zip está comprimido: Aedos solo lee los que crea él mismo.");
    // Los datos empiezan tras la cabecera local, que tiene su propio nombre y "extra".
    const local = await view(localOffset, 30);
    const dataStart = localOffset + 30 + local.getUint16(26, true) + local.getUint16(28, true);
    files.set(name, zip.slice(dataStart, dataStart + size));
    at += 46 + nameLength + extraLength + commentLength;
  }
  return files;
}
