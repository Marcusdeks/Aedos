import { afterEach, describe, expect, it, vi } from "vitest";
import { writeOpfsFile } from "./opfs-write";

/**
 * Simula OPFS en un navegador SIN `createWritable` (Safari anterior a la 26).
 * En Node no existe `window`, así que `writeOpfsFile` se comporta como dentro
 * de un Worker: el caso en el que debe usar la escritura síncrona.
 */
function fakeOpfs(file: { createSyncAccessHandle?: unknown }) {
  vi.stubGlobal("navigator", {
    storage: { getDirectory: async () => ({ getDirectoryHandle: async () => ({ getFileHandle: async () => file }) }) },
  });
}

/** Un fichero falso en memoria. `asyncMethods` imita a Safari < 16.4, donde sus métodos devolvían promesas. */
function syncFile(initial: number[], asyncMethods = false) {
  let bytes = Uint8Array.from(initial);
  const wrap = <T>(value: T) => (asyncMethods ? Promise.resolve(value) : value);
  const access = {
    truncate: (size: number) => wrap(void (bytes = bytes.slice(0, size))),
    write: (data: Uint8Array, { at }: { at: number }) => {
      const next = new Uint8Array(Math.max(bytes.length, at + data.length));
      next.set(bytes);
      next.set(data, at);
      bytes = next;
      return wrap(data.length);
    },
    flush: () => wrap(undefined),
    close: vi.fn(() => wrap(undefined)),
  };
  return { file: { createSyncAccessHandle: async () => access }, access, read: () => new TextDecoder().decode(bytes) };
}

afterEach(() => vi.unstubAllGlobals());

describe("writeOpfsFile sin createWritable", () => {
  it("sustituye el fichero entero por un texto", async () => {
    const { file, access, read } = syncFile([...new TextEncoder().encode("contenido viejo y largo")]);
    fakeOpfs(file);
    await writeOpfsFile("carpeta", "f.json", "nuevo");
    expect(read()).toBe("nuevo");
    expect(access.close).toHaveBeenCalled();
  });

  it("escribe una descarga en curso trozo a trozo", async () => {
    const { file, read } = syncFile([], true);
    fakeOpfs(file);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        ["ho", "la"].forEach((part) => controller.enqueue(new TextEncoder().encode(part)));
        controller.close();
      },
    });
    await writeOpfsFile("carpeta", "modelo", stream);
    expect(read()).toBe("hola");
  });

  it("escribe un Blob", async () => {
    const { file, read } = syncFile([]);
    fakeOpfs(file);
    await writeOpfsFile("carpeta", "0001.wav", new Blob(["audio"]));
    expect(read()).toBe("audio");
  });

  it("avisa si el navegador no tiene ninguna forma de escribir", async () => {
    fakeOpfs({});
    await expect(writeOpfsFile("carpeta", "f", "x")).rejects.toThrow(/no permite guardar/);
  });
});
