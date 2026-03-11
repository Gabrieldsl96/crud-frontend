"use client";

import { useState } from "react";
import UserCard from "./UserCard";
import Modal from "@/shared/components/Modal";
import Button from "@/shared/components/Button";
import UserForm from "./UserForm";
import ErrorBoundary from "@/shared/components/ErrorBoundary";
import { useUsers, useDeleteUser } from "../hooks/useUsers";
import useUsersStore from "../store/usersStore";
import useAuthStore from "@/features/auth/store/authStore";

/**
 * Lista paginada de usuários com ações de edição e exclusão.
 */
export default function UserTable() {
  const currentUser = useAuthStore((state) => state.user);
  const isAdmin = currentUser?.role === "ADMIN";

  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useUsers({ page, limit: 20 });

  const selectedUser = useUsersStore((state) => state.selectedUser);
  const isEditModalOpen = useUsersStore((state) => state.isEditModalOpen);
  const isDeleteModalOpen = useUsersStore((state) => state.isDeleteModalOpen);
  const openEditModal = useUsersStore((state) => state.openEditModal);
  const closeEditModal = useUsersStore((state) => state.closeEditModal);
  const openDeleteModal = useUsersStore((state) => state.openDeleteModal);
  const closeDeleteModal = useUsersStore((state) => state.closeDeleteModal);

  const { mutate: deleteUser, isPending: isDeleting } = useDeleteUser();

  function handleDeleteConfirm() {
    if (!selectedUser) return;
    deleteUser(selectedUser.id, {
      onSuccess: () => closeDeleteModal(),
    });
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        <span className="ml-3 text-gray-500 text-sm">Carregando usuários...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <p className="text-red-600 font-medium">Erro ao carregar usuários.</p>
        <p className="text-red-400 text-sm mt-1">Verifique sua conexão ou tente novamente.</p>
      </div>
    );
  }

  const users = data?.users ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <ErrorBoundary>
      <div className="flex flex-col gap-4">
        {users.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p>Nenhum usuário encontrado.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((user) => {
              const canEdit = isAdmin || currentUser?.id === user.id;
              const canDelete = isAdmin || currentUser?.id === user.id;
              return (
                <UserCard
                  key={user.id}
                  user={user}
                  onEdit={openEditModal}
                  onDelete={openDeleteModal}
                  canEdit={canEdit}
                  canDelete={canDelete}
                />
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-4">
            <Button
              variant="secondary"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Anterior
            </Button>
            <span className="text-sm text-gray-500">
              Página {page} de {totalPages}
            </span>
            <Button
              variant="secondary"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Próxima
            </Button>
          </div>
        )}
      </div>

      {/* Modal de edição */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={closeEditModal}
        title="Editar usuário"
      >
        {selectedUser && (
          <UserForm
            user={selectedUser}
            onSuccess={closeEditModal}
            onCancel={closeEditModal}
          />
        )}
      </Modal>

      {/* Modal de confirmação de exclusão */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        title="Confirmar exclusão"
        footer={
          <>
            <Button variant="secondary" onClick={closeDeleteModal} disabled={isDeleting}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} disabled={isDeleting}>
              {isDeleting ? "Excluindo..." : "Excluir"}
            </Button>
          </>
        }
      >
        <p className="text-gray-700 text-sm">
          Tem certeza que deseja excluir o usuário{" "}
          <strong className="font-semibold">{selectedUser?.name}</strong>? Esta ação não pode ser
          desfeita.
        </p>
      </Modal>
    </ErrorBoundary>
  );
}
