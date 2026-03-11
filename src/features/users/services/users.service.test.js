import { describe, it, expect, vi, beforeEach } from "vitest";
import { getUsers, getUserById, updateUser, deleteUser } from "./users.service";

vi.mock("@/shared/services/api", () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockUser = {
  id: "a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b",
  name: "João Silva",
  email: "joao@email.com",
  role: "USER",
  createdAt: "2026-03-10T14:00:00.000Z",
  updatedAt: "2026-03-10T14:00:00.000Z",
};

describe("users.service", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("getUsers", () => {
    it("deve buscar lista de usuários com paginação padrão", async () => {
      const api = (await import("@/shared/services/api")).default;
      api.get.mockResolvedValue({
        data: { data: { users: [mockUser], total: 1, page: 1, limit: 20, totalPages: 1 } },
      });

      const result = await getUsers();
      expect(api.get).toHaveBeenCalledWith("/users", { params: { page: 1, limit: 20 } });
      expect(result.users).toHaveLength(1);
      expect(result.users[0].name).toBe("João Silva");
    });

    it("deve passar os parâmetros de paginação corretamente", async () => {
      const api = (await import("@/shared/services/api")).default;
      api.get.mockResolvedValue({
        data: { data: { users: [], total: 0, page: 2, limit: 10, totalPages: 0 } },
      });

      await getUsers({ page: 2, limit: 10 });
      expect(api.get).toHaveBeenCalledWith("/users", { params: { page: 2, limit: 10 } });
    });
  });

  describe("getUserById", () => {
    it("deve buscar um usuário pelo ID", async () => {
      const api = (await import("@/shared/services/api")).default;
      api.get.mockResolvedValue({ data: { data: mockUser } });

      const result = await getUserById(mockUser.id);
      expect(api.get).toHaveBeenCalledWith(`/users/${mockUser.id}`);
      expect(result.email).toBe("joao@email.com");
    });
  });

  describe("updateUser", () => {
    it("deve atualizar dados do usuário", async () => {
      const api = (await import("@/shared/services/api")).default;
      const updated = { ...mockUser, name: "João Atualizado" };
      api.put.mockResolvedValue({ data: { data: updated } });

      const result = await updateUser(mockUser.id, { name: "João Atualizado" });
      expect(api.put).toHaveBeenCalledWith(`/users/${mockUser.id}`, { name: "João Atualizado" });
      expect(result.name).toBe("João Atualizado");
    });
  });

  describe("deleteUser", () => {
    it("deve deletar o usuário", async () => {
      const api = (await import("@/shared/services/api")).default;
      api.delete.mockResolvedValue({ status: 204 });

      await deleteUser(mockUser.id);
      expect(api.delete).toHaveBeenCalledWith(`/users/${mockUser.id}`);
    });
  });
});
