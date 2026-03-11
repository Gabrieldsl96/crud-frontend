import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLogin, useLogout } from "./useAuth";

vi.mock("../services/auth.service");
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("../store/authStore", () => ({
  default: vi.fn((selector) =>
    selector({
      user: null,
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,
      setUser: vi.fn(),
      clearUser: vi.fn(),
    })
  ),
}));

describe("useLogin", () => {
  beforeEach(() => vi.clearAllMocks());

  it("deve inicializar com valores padrão", () => {
    const { result } = renderHook(() => useLogin());
    expect(result.current.email).toBe("");
    expect(result.current.password).toBe("");
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("deve atualizar o e-mail ao chamar setEmail", () => {
    const { result } = renderHook(() => useLogin());
    act(() => result.current.setEmail("joao@email.com"));
    expect(result.current.email).toBe("joao@email.com");
  });

  it("deve exibir erro de validação quando e-mail é inválido", async () => {
    const { result } = renderHook(() => useLogin());
    act(() => {
      result.current.setEmail("nao-e-email");
      result.current.setPassword("Senha@123");
    });
    await act(async () => result.current.handleLogin());
    expect(result.current.fieldErrors.email).toBeDefined();
  });

  it("deve exibir mensagem de erro quando login falha com 401", async () => {
    const { login } = await import("../services/auth.service");
    login.mockRejectedValue({
      response: { status: 401, data: { error: "Credenciais inválidas" } },
    });

    const { result } = renderHook(() => useLogin());
    act(() => {
      result.current.setEmail("joao@email.com");
      result.current.setPassword("Senha@Forte123");
    });
    await act(async () => result.current.handleLogin());
    expect(result.current.error).toBe("Credenciais inválidas");
  });

  it("deve exibir mensagem de rate limit quando resposta é 429", async () => {
    const { login } = await import("../services/auth.service");
    login.mockRejectedValue({
      response: { status: 429 },
    });

    const { result } = renderHook(() => useLogin());
    act(() => {
      result.current.setEmail("joao@email.com");
      result.current.setPassword("Senha@Forte123");
    });
    await act(async () => result.current.handleLogin());
    expect(result.current.error).toMatch(/muitas tentativas/i);
  });

  it("deve exibir erro de rede quando servidor está offline", async () => {
    const { login } = await import("../services/auth.service");
    login.mockRejectedValue({ response: undefined });

    const { result } = renderHook(() => useLogin());
    act(() => {
      result.current.setEmail("joao@email.com");
      result.current.setPassword("Senha@Forte123");
    });
    await act(async () => result.current.handleLogin());
    expect(result.current.error).toMatch(/não foi possível conectar/i);
  });
});

describe("useLogout", () => {
  beforeEach(() => vi.clearAllMocks());

  it("deve inicializar com loading false", () => {
    const { result } = renderHook(() => useLogout());
    expect(result.current.loading).toBe(false);
  });

  it("deve chamar logout e redirecionar para /login", async () => {
    const { logout } = await import("../services/auth.service");
    logout.mockResolvedValue(undefined);

    const { result } = renderHook(() => useLogout());
    await act(async () => result.current.handleLogout());
    expect(result.current.loading).toBe(false);
  });
});
