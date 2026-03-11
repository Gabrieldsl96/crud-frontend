import { describe, it, expect, beforeEach } from "vitest";
import useUsersStore from "./usersStore";

const mockUser = { id: "1", name: "João", email: "joao@email.com", role: "USER" };

describe("usersStore", () => {
  beforeEach(() => {
    useUsersStore.setState({
      selectedUser: null,
      isEditModalOpen: false,
      isDeleteModalOpen: false,
    });
  });

  it("deve inicializar com estado padrão", () => {
    const state = useUsersStore.getState();
    expect(state.selectedUser).toBeNull();
    expect(state.isEditModalOpen).toBe(false);
    expect(state.isDeleteModalOpen).toBe(false);
  });

  it("deve abrir modal de edição com openEditModal", () => {
    useUsersStore.getState().openEditModal(mockUser);
    const state = useUsersStore.getState();
    expect(state.isEditModalOpen).toBe(true);
    expect(state.selectedUser).toEqual(mockUser);
  });

  it("deve fechar modal de edição com closeEditModal", () => {
    useUsersStore.getState().openEditModal(mockUser);
    useUsersStore.getState().closeEditModal();
    const state = useUsersStore.getState();
    expect(state.isEditModalOpen).toBe(false);
    expect(state.selectedUser).toBeNull();
  });

  it("deve abrir modal de exclusão com openDeleteModal", () => {
    useUsersStore.getState().openDeleteModal(mockUser);
    const state = useUsersStore.getState();
    expect(state.isDeleteModalOpen).toBe(true);
    expect(state.selectedUser).toEqual(mockUser);
  });

  it("deve fechar modal de exclusão com closeDeleteModal", () => {
    useUsersStore.getState().openDeleteModal(mockUser);
    useUsersStore.getState().closeDeleteModal();
    const state = useUsersStore.getState();
    expect(state.isDeleteModalOpen).toBe(false);
    expect(state.selectedUser).toBeNull();
  });

  it("não deve abrir dois modais ao mesmo tempo", () => {
    useUsersStore.getState().openEditModal(mockUser);
    useUsersStore.getState().openDeleteModal(mockUser);
    const state = useUsersStore.getState();
    expect(state.isEditModalOpen).toBe(true);
    expect(state.isDeleteModalOpen).toBe(true);
  });
});
