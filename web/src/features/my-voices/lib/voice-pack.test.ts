import { describe, expect, it } from "vitest";
import { isVoicePack, readVoicePack } from "./voice-pack";
import { createZip } from "./zip";

const json = (value: unknown) => new TextEncoder().encode(JSON.stringify(value));
const pack = (files: Record<string, Uint8Array>) =>
  createZip(Object.entries(files).map(([name, data]) => ({ name, data })));

describe("fichero de voz (.aedosvoz)", () => {
  it("reconoce la extensión sin importar mayúsculas", () => {
    expect(isVoicePack(new File([], "Abuela.aedosvoz"))).toBe(true);
    expect(isVoicePack(new File([], "ABUELA.AEDOSVOZ"))).toBe(true);
    expect(isVoicePack(new File([], "abuela.zip"))).toBe(false);
  });

  it("lee el nombre, el género, el modelo y la configuración", async () => {
    const voice = await readVoicePack(
      pack({
        "aedos-voz.json": json({ formato: "aedos-voz", version: 1, nombre: "Abuela", genero: "female" }),
        "voz.onnx": Uint8Array.of(8, 1, 2),
        "voz.onnx.json": json({ espeak: { voice: "es" } }),
      }),
    );
    expect(voice.name).toBe("Abuela");
    expect(voice.gender).toBe("female");
    expect([...new Uint8Array(await voice.model.arrayBuffer())]).toEqual([8, 1, 2]);
    expect(JSON.parse(await voice.config.text())).toEqual({ espeak: { voice: "es" } });
  });

  it("rechaza un .zip cualquiera o un fichero que no es un .zip", async () => {
    const otherZip = pack({ "foto.jpg": Uint8Array.of(1) });
    await expect(readVoicePack(otherZip)).rejects.toThrow(/no es una voz de Aedos/);
    await expect(readVoicePack(new Blob(["hola"]))).rejects.toThrow(/no es una voz de Aedos/);
  });

  it("no se fía de lo que trae: nombre recortado y género por defecto", async () => {
    const voice = await readVoicePack(
      pack({
        "aedos-voz.json": json({ formato: "aedos-voz", nombre: "x".repeat(500), genero: "robot" }),
        "voz.onnx": Uint8Array.of(8),
        "voz.onnx.json": json({}),
      }),
    );
    expect(voice.name).toHaveLength(40);
    expect(voice.gender).toBe("female");
  });
});
