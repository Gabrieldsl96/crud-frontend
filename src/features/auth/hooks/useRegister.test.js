import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useRegister } from "./useRegister";

vi.mock("../services/auth.service");
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("useRegister", () => {
  beforeEach(() => vi.clearAllMocks());

  it("deve inicializar com valores padrão", () => {
    const { result } = renderHook(() => useRegister());
    expect(result.current.name).toBe("");
    expect(result.current.email).toBe("");
    expect(result.current.password).toBe("");
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("deve exibir erro de validação quando nome é vazio", async () => {
    const { result } = renderHook(() => useRegister());
    await act(async () => result.current.handleRegister({ preventDefault: vi.fn() }));
    expect(result.current.fieldErrors.name).toBeDefined();
  });

  it("deve exibir erro quando e-mail é inválido", async () => {
    const { result } = renderHook(() => useRegister());
    act(() => {
      result.current.setName("João");
      result.current.setEmail("email-invalido");
      result.current.setPassword("Senha@123");
    });
    await act(async () => result.current.handleRegister({ preventDefault: vi.fn() }));
    expect(result.current.fieldErrors.email).toBeDefined();
  });

  it("deve exibir erro 409 quando e-mail já está cadastrado", async () => {
    const { register } = await import("../services/auth.service");
    register.mockRejectedValue({ response: { status: 409 } });

    const { result } = renderHook(() => useRegister());
    act(() => {
      result.current.setName("João");
      result.current.setEmail("joao@email.com");
      result.current.setPassword("Senha@123456");
    });
    await act(async () => result.current.handleRegister({ preventDefault: vi.fn() }));
    expect(result.current.error).toMatch(/e-mail já cadastrado/i);
  });

  it("deve exibir erro de campo mapeado quando API retorna 400 com details", async () => {
    const { register } = await import("../services/auth.service");
    register.mockRejectedValue({
      response: {
        status: 400,
        data: { details: [{ field: "email", message: "E-mail inválido" }] },
      },
    });

    const { result } = renderHook(() => useRegister());
    act(() => {
      result.current.setName("João");
      result.current.setEmail("joao@email.com");
      result.current.setPassword("Senha@123456");
    });
    await act(async () => result.current.handleRegister({ preventDefault: vi.fn() }));
    expect(result.current.fieldErrors.email).toBe("E-mail inválido");
  });

  it("deve exibir erro de rede quando servidor está offline", async () => {
    const { register } = await import("../services/auth.service");
    register.mockRejectedValue({ response: undefined });

    const { result } = renderHook(() => useRegister());
    act(() => {
      result.current.setName("João");
      result.current.setEmail("joao@email.com");
      result.current.setPassword("Senha@123456");
    });
    await act(async () => result.current.handleRegister({ preventDefault: vi.fn() }));
    expect(result.current.error).toMatch(/não foi possível conectar/i);
  });
});
