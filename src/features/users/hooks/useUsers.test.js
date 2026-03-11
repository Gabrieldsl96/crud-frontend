import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { useUsers, useUser, useUpdateUser, useDeleteUser } from "./useUsers";
import * as usersService from "../services/users.service";

vi.mock("../services/users.service");

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }) => createElement(QueryClientProvider, { client: queryClient }, children);
}

describe("useUsers", () => {
  beforeEach(() => vi.clearAllMocks());

  it("deve retornar lista de usuários com sucesso", async () => {
    const mockData = { users: [{ id: "1", name: "João" }], total: 1 };
    usersService.getUsers.mockResolvedValue(mockData);

    const { result } = renderHook(() => useUsers(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockData);
  });

  it("deve retornar erro quando getUsers falha", async () => {
    usersService.getUsers.mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useUsers(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe("useUser", () => {
  beforeEach(() => vi.clearAllMocks());

  it("deve retornar dados de um usuário por ID", async () => {
    const mockUser = { id: "1", name: "João", email: "joao@email.com", role: "USER" };
    usersService.getUserById.mockResolvedValue(mockUser);

    const { result } = renderHook(() => useUser("1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockUser);
  });

  it("não deve fazer fetch quando id é falsy", () => {
    const { result } = renderHook(() => useUser(null), { wrapper: createWrapper() });
    expect(result.current.fetchStatus).toBe("idle");
  });
});

describe("useUpdateUser", () => {
  beforeEach(() => vi.clearAllMocks());

  it("deve chamar updateUser com os parâmetros corretos", async () => {
    usersService.updateUser.mockResolvedValue({ id: "1", name: "João Atualizado" });

    const { result } = renderHook(() => useUpdateUser(), { wrapper: createWrapper() });
    result.current.mutate({ id: "1", data: { name: "João Atualizado" } });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(usersService.updateUser).toHaveBeenCalledWith("1", { name: "João Atualizado" });
  });
});

describe("useDeleteUser", () => {
  beforeEach(() => vi.clearAllMocks());

  it("deve chamar deleteUser com o ID correto", async () => {
    usersService.deleteUser.mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteUser(), { wrapper: createWrapper() });
    result.current.mutate("1");
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(usersService.deleteUser).toHaveBeenCalledWith("1");
  });
});
