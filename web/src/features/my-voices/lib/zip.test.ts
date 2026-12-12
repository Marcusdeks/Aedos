import { describe, expect, it } from "vitest";
import { crc32, createZip, readZip } from "./zip";

const text = (s: string) => new TextEncoder().encode(s);

describe("zip", () => {
  it("crc32 da el valor de referencia del estándar", () => {
    // "123456789" → CBF43926 es el valor de comprobación oficial del CRC-32.
    expect(crc32(text("123456789"))).toBe(0xcbf43926);
  });

  it("empaqueta los ficheros con sus cabeceras y el índice final", async () => {
    const zip = new Uint8Array(
      await createZip([
        { name: "metadata.csv", data: text("0001.wav|Hola.\n") },
        { name: "wavs/0001.wav", data: text("RIFF") },
      ]).arrayBuffer(),
    );
    const view = new DataView(zip.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50); // empieza por una cabecera local
    // El registro de cierre son los 22 últimos bytes: 2 ficheros y dónde empieza el índice.
    const end = zip.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(2);
    const indexStart = view.getUint32(end + 16, true);
    expect(view.getUint32(indexStart, true)).toBe(0x02014b50);
    // Los datos van tal cual (sin comprimir), justo detrás de la cabecera y el nombre.
    expect(new TextDecoder().decode(zip.slice(30 + "metadata.csv".length, 30 + 12 + 15))).toBe("0001.wav|Hola.\n");
  });
});

describe("readZip", () => {
  it("recupera los ficheros que guardó createZip", async () => {
    const zip = createZip([
      { name: "a.txt", data: text("hola") },
      { name: "carpeta/b.bin", data: Uint8Array.of(1, 2, 3) },
    ]);
    const files = await readZip(zip);
    expect([...files.keys()]).toEqual(["a.txt", "carpeta/b.bin"]);
    expect(await files.get("a.txt")!.text()).toBe("hola");
    expect([...new Uint8Array(await files.get("carpeta/b.bin")!.arrayBuffer())]).toEqual([1, 2, 3]);
  });

  it("rechaza lo que no es un .zip", async () => {
    await expect(readZip(new Blob(["esto no es un zip, solo texto suelto"]))).rejects.toThrow(/no es un .zip/);
  });
});
