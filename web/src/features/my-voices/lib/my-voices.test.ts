import { describe, expect, it } from "vitest";
import { pickVoiceFiles } from "./my-voices";

const file = (name: string, size = 10) => new File([new Uint8Array(size)], name);

describe("pickVoiceFiles", () => {
  it("separa el modelo y la configuración, lleguen en el orden que lleguen", () => {
    const model = file("es_ES-maria-medium.onnx");
    const config = file("es_ES-maria-medium.onnx.json");
    expect(pickVoiceFiles([config, model])).toEqual({ model, config });
  });

  it("exige exactamente los dos ficheros", () => {
    expect(() => pickVoiceFiles([file("voz.onnx")])).toThrow(/DOS/);
    expect(() => pickVoiceFiles([file("a.onnx"), file("b.onnx")])).toThrow(/DOS/);
    expect(() => pickVoiceFiles([file("a.onnx"), file("a.onnx.json"), file("x.txt")])).toThrow(/DOS/);
  });

  it("rechaza un modelo demasiado grande para ser de Piper", () => {
    const huge = { name: "voz.onnx", size: 500 * 1_048_576 } as File;
    expect(() => pickVoiceFiles([huge, file("voz.onnx.json")])).toThrow(/pesa demasiado/);
  });
});
