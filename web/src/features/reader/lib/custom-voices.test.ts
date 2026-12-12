import { describe, expect, it } from "vitest";
import { parseEntries, parsePiperConfig, toVoice } from "./custom-voices";

const ENTRY = { id: "mia-1234-abcd", name: "Mi voz", gender: "female" };

describe("parseEntries", () => {
  it("acepta entradas válidas y descarta las manipuladas", () => {
    const raw = JSON.stringify([
      ENTRY,
      { ...ENTRY, id: "mia-../../otro" }, // id que intenta salir de la carpeta
      { ...ENTRY, id: "es-davefx" }, // no es una voz propia
      { ...ENTRY, name: "" },
      { ...ENTRY, gender: "robot" },
      null,
    ]);
    expect(parseEntries(raw)).toEqual([ENTRY]);
  });

  it("devuelve una lista vacía si no hay nada o el JSON está roto", () => {
    expect(parseEntries(null)).toEqual([]);
    expect(parseEntries("{roto")).toEqual([]);
    expect(parseEntries('{"no": "es una lista"}')).toEqual([]);
  });

  it("toVoice la convierte en una voz de Piper propia", () => {
    expect(toVoice({ id: "mia-1", name: "Mi voz", gender: "male" })).toMatchObject({
      engine: "piper",
      model: "mia-1",
      speaker: 0,
      custom: true,
    });
  });
});

describe("parsePiperConfig", () => {
  const CONFIG = {
    audio: { sample_rate: 22050, quality: "medium" },
    espeak: { voice: "es" },
    inference: { noise_scale: 0.667, length_scale: 1, noise_w: 0.8 },
    phoneme_id_map: { a: [14] },
  };

  it("devuelve solo los campos que usa Aedos", () => {
    expect(parsePiperConfig(CONFIG)).toEqual({
      audio: { sample_rate: 22050 },
      inference: { noise_scale: 0.667, length_scale: 1, noise_w: 0.8 },
      espeak: { voice: "es" },
    });
  });

  it("rechaza voces que no son de castellano de España", () => {
    expect(() => parsePiperConfig({ ...CONFIG, espeak: { voice: "es-419" } })).toThrow(/España/);
    expect(() => parsePiperConfig({ ...CONFIG, espeak: undefined })).toThrow(/España/);
    expect(() => parsePiperConfig(null)).toThrow(/España/);
  });

  it("rechaza frecuencias y ajustes absurdos", () => {
    expect(() => parsePiperConfig({ ...CONFIG, audio: { sample_rate: 1e9 } })).toThrow(/frecuencia/);
    expect(() => parsePiperConfig({ ...CONFIG, inference: { length_scale: "1" } })).toThrow(/ajustes de lectura/);
  });

  it("usa los ajustes por defecto de Piper si faltan", () => {
    expect(parsePiperConfig({ ...CONFIG, inference: undefined }).inference).toEqual({
      noise_scale: 0.667,
      length_scale: 1,
      noise_w: 0.8,
    });
  });
});
