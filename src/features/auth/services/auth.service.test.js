import { describe, it, expect, vi, beforeEach } from "vitest";
import { register, login, refreshToken, logout } from "./auth.service";

vi.mock("@/shared/services/api", () => ({
  default: {
    post: vi.fn(),
  },
}));

import api from "@/shared/services/api";

describe("auth.service", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("register", () => {
    it("deve registrar usuário e retornar data", async () => {
      const mockData = { id: "1", name: "João", email: "joao@email.com", role: "USER" };
      api.post.mockResolvedValue({ data: { data: mockData } });

      const result = await register({ name: "João", email: "joao@email.com", password: "Senha@123" });
      expect(api.post).toHaveBeenCalledWith("/auth/register", expect.objectContaining({ name: "João" }));
      expect(result).toEqual(mockData);
    });
  });

  describe("login", () => {
    it("deve autenticar e retornar user e tokens", async () => {
      const mockData = { user: { id: "1", name: "João" }, accessToken: "abc", refreshToken: "xyz" };
      api.post.mockResolvedValue({ data: { data: mockData } });

      const result = await login({ email: "joao@email.com", password: "Senha@123" });
      expect(api.post).toHaveBeenCalledWith("/auth/login", { email: "joao@email.com", password: "Senha@123" });
      expect(result).toEqual(mockData);
    });

    it("deve propagar erro quando credenciais são inválidas", async () => {
      api.post.mockRejectedValue({ response: { status: 401 } });
      await expect(login({ email: "x@x.com", password: "errada" })).rejects.toMatchObject({ response: { status: 401 } });
    });
  });

  describe("refreshToken", () => {
    it("deve renovar token e retornar novos tokens", async () => {
      const mockData = { accessToken: "novo-access", refreshToken: "novo-refresh" };
      api.post.mockResolvedValue({ data: { data: mockData } });

      const result = await refreshToken("meu-refresh-token");
      expect(api.post).toHaveBeenCalledWith("/auth/refresh", { refreshToken: "meu-refresh-token" });
      expect(result).toEqual(mockData);
    });
  });

  describe("logout", () => {
    it("deve chamar POST /auth/logout", async () => {
      api.post.mockResolvedValue({});
      await logout();
      expect(api.post).toHaveBeenCalledWith("/auth/logout");
    });
  });
});
