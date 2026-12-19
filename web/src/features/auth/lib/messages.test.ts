import { describe, expect, it } from "vitest";
import { authErrorMessage } from "./messages";

describe("authErrorMessage", () => {
  it("traduce los errores conocidos por su código", () => {
    expect(authErrorMessage({ code: "email_not_confirmed" })).toMatch(/confirma tu cuenta/);
  });

  it("no revela si el fallo es el correo o la contraseña", () => {
    expect(authErrorMessage({ code: "invalid_credentials" })).toBe("El correo o la contraseña no son correctos.");
  });

  it("un error desconocido (o sin conexión) da un mensaje general", () => {
    expect(authErrorMessage({ code: "algo_nuevo" })).toMatch(/vuelve a intentarlo/);
    expect(authErrorMessage({})).toMatch(/vuelve a intentarlo/);
  });
});
