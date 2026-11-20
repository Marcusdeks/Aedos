import { describe, expect, it } from "vitest";
import { trimSilence } from "./recording";

describe("trimSilence", () => {
  // 10 muestras por segundo: el margen de 100 ms es 1 muestra.
  const RATE = 10;

  it("quita el silencio de los extremos dejando un pequeño margen", () => {
    const samples = Float32Array.of(0, 0, 0, 0.5, -0.4, 0.3, 0, 0, 0);
    expect([...trimSilence(samples, RATE)]).toEqual([0, 0.5, -0.4, 0.3, 0].map(Math.fround));
  });

  it("devuelve vacío si todo es silencio", () => {
    expect(trimSilence(new Float32Array(20), RATE)).toHaveLength(0);
  });
});
