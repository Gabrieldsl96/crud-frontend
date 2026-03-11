import { create } from "zustand";

/**
 * Store de UI para o módulo de usuários.
 * Gerencia estado de modais e usuário selecionado.
 */
const useUsersStore = create((set) => ({
  selectedUser: null,
  isEditModalOpen: false,
  isDeleteModalOpen: false,
  isCreateModalOpen: false,

  /** @param {object} user */
  openEditModal: (user) => set({ selectedUser: user, isEditModalOpen: true }),
  closeEditModal: () => set({ isEditModalOpen: false, selectedUser: null }),

  /** @param {object} user */
  openDeleteModal: (user) => set({ selectedUser: user, isDeleteModalOpen: true }),
  closeDeleteModal: () => set({ isDeleteModalOpen: false, selectedUser: null }),

  openCreateModal: () => set({ isCreateModalOpen: true }),
  closeCreateModal: () => set({ isCreateModalOpen: false }),
}));

export default useUsersStore;
