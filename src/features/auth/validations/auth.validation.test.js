import { describe, it, expect } from "vitest";
import { validateLogin, validateRegister } from "@/features/auth/validations/auth.validation";

describe("validateLogin", () => {
  it("deve retornar erro quando e-mail está vazio", () => {
    const errors = validateLogin({ email: "", password: "Senha@123" });
    expect(errors.email).toBeDefined();
  });

  it("deve retornar erro quando e-mail é inválido", () => {
    const errors = validateLogin({ email: "nao-e-email", password: "Senha@123" });
    expect(errors.email).toBeDefined();
  });

  it("deve retornar erro quando senha está vazia", () => {
    const errors = validateLogin({ email: "joao@email.com", password: "" });
    expect(errors.password).toBeDefined();
  });

  it("deve retornar erro quando senha tem menos de 8 caracteres", () => {
    const errors = validateLogin({ email: "joao@email.com", password: "abc" });
    expect(errors.password).toBeDefined();
  });

  it("deve retornar objeto vazio para dados válidos", () => {
    const errors = validateLogin({ email: "joao@email.com", password: "Senha@123" });
    expect(Object.keys(errors)).toHaveLength(0);
  });
});

describe("validateRegister", () => {
  const valid = { name: "João Silva", email: "joao@email.com", password: "Senha@Forte123" };

  it("deve retornar erro quando nome está vazio", () => {
    const errors = validateRegister({ ...valid, name: "" });
    expect(errors.name).toBeDefined();
  });

  it("deve retornar erro quando nome tem menos de 2 caracteres", () => {
    const errors = validateRegister({ ...valid, name: "J" });
    expect(errors.name).toBeDefined();
  });

  it("deve retornar erro quando senha não tem maiúscula", () => {
    const errors = validateRegister({ ...valid, password: "senha@forte123" });
    expect(errors.password).toBeDefined();
  });

  it("deve retornar erro quando senha não tem caractere especial", () => {
    const errors = validateRegister({ ...valid, password: "SenhaForte123" });
    expect(errors.password).toBeDefined();
  });

  it("deve retornar objeto vazio para dados válidos", () => {
    const errors = validateRegister(valid);
    expect(Object.keys(errors)).toHaveLength(0);
  });
});
