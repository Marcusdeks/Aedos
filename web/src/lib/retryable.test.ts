import { describe, expect, it, vi } from "vitest";
import { retryable, retryableByKey } from "./retryable";

describe("retryable", () => {
  it("carga una sola vez aunque se pida varias veces a la vez", async () => {
    const load = vi.fn(async () => "modelo");
    const get = retryable(load);
    const [a, b] = await Promise.all([get(), get()]);
    expect([a, b, await get()]).toEqual(["modelo", "modelo", "modelo"]);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("si falla, la siguiente llamada lo vuelve a intentar", async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error("sin conexión")).mockResolvedValueOnce("modelo");
    const get = retryable(load);
    await expect(get()).rejects.toThrow("sin conexión");
    await expect(get()).resolves.toBe("modelo");
    expect(load).toHaveBeenCalledTimes(2);
  });
});

describe("retryableByKey", () => {
  it("carga una vez por cada clave", async () => {
    const load = vi.fn(async (style: string) => `estilo ${style}`);
    const get = retryableByKey(load);
    expect(await get("F5")).toBe("estilo F5");
    expect(await get("M5")).toBe("estilo M5");
    await get("F5");
    expect(load).toHaveBeenCalledTimes(2);
  });
});
