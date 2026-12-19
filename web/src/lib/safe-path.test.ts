import { describe, expect, it } from "vitest";
import { safePath } from "./safe-path";

describe("safePath", () => {
  it("acepta rutas de esta web, con su búsqueda", () => {
    expect(safePath("/libro/abc")).toBe("/libro/abc");
    expect(safePath("/voces?x=1#y")).toBe("/voces?x=1#y");
  });

  it("rechaza cualquier intento de salir a otra web", () => {
    for (const next of ["https://web-falsa.com", "//web-falsa.com", "/\\web-falsa.com", "javascript:alert(1)", ""]) {
      expect(safePath(next)).toBe("/");
    }
  });

  it("sin destino, vuelve al inicio", () => {
    expect(safePath(null)).toBe("/");
    expect(safePath(undefined)).toBe("/");
  });
});
