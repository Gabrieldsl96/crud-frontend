"use client";

import { use } from "react";
import { useUser, useUpdateUser } from "@/features/users/hooks/useUsers";
import { useDeleteUser } from "@/features/users/hooks/useUsers";
import useAuthStore from "@/features/auth/store/authStore";
import ErrorBoundary from "@/shared/components/ErrorBoundary";
import Modal from "@/shared/components/Modal";
import UserForm from "@/features/users/components/UserForm";
import Button from "@/shared/components/Button";
import { formatDateTime } from "@/shared/utils/formatDate";
import { ROLE_LABELS } from "@/shared/constants";
import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Perfil individual de um usuário.
 * @param {{ params: Promise<{ id: string }> }} props
 */
export default function UserProfilePage({ params }) {
  const { id } = use(params);
  const currentUser = useAuthStore((state) => state.user);
  const isAdmin = currentUser?.role === "ADMIN";
  const isOwnProfile = currentUser?.id === id;
  const canEdit = isAdmin || isOwnProfile;
  const canDelete = isAdmin || isOwnProfile;

  const { data: user, isLoading, isError } = useUser(id);
  const { mutate: deleteUser, isPending: isDeleting } = useDeleteUser();
  const clearUser = useAuthStore((state) => state.clearUser);
  const router = useRouter();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  function handleDeleteConfirm() {
    deleteUser(id, {
      onSuccess: () => {
        if (isOwnProfile) {
          clearUser();
          router.push("/login");
        } else {
          router.push("/users");
        }
      },
    });
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        <span className="ml-3 text-gray-500 text-sm">Carregando perfil...</span>
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-md mx-auto mt-8">
        <p className="text-red-600 font-medium">Usuário não encontrado.</p>
        <Button variant="secondary" onClick={() => router.back()} className="mt-4">
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="max-w-lg mx-auto flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-800">Perfil do usuário</h1>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-2xl uppercase">
              {user.name?.charAt(0) ?? "?"}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">{user.name}</h2>
              <p className="text-gray-500 text-sm">{user.email}</p>
              <span
                className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-1 ${
                  user.role === "ADMIN"
                    ? "bg-purple-100 text-purple-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {ROLE_LABELS[user.role] ?? user.role}
              </span>
            </div>
          </div>

          <div className="border-t pt-4 flex flex-col gap-2 text-sm text-gray-500">
            <p><span className="font-medium text-gray-600">ID:</span> {user.id}</p>
            <p><span className="font-medium text-gray-600">Criado em:</span> {formatDateTime(user.createdAt)}</p>
            <p><span className="font-medium text-gray-600">Atualizado:</span> {formatDateTime(user.updatedAt)}</p>
          </div>

          {(canEdit || canDelete) && (
            <div className="flex gap-2 mt-6 pt-4 border-t">
              {canEdit && (
                <Button onClick={() => setIsEditOpen(true)} className="flex-1">
                  Editar
                </Button>
              )}
              {canDelete && (
                <Button variant="danger" onClick={() => setIsDeleteOpen(true)} className="flex-1">
                  Excluir conta
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Editar perfil">
        <UserForm
          user={user}
          onSuccess={() => setIsEditOpen(false)}
          onCancel={() => setIsEditOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Confirmar exclusão"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsDeleteOpen(false)} disabled={isDeleting}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} disabled={isDeleting}>
              {isDeleting ? "Excluindo..." : "Excluir"}
            </Button>
          </>
        }
      >
        <p className="text-gray-700 text-sm">
          Tem certeza que deseja excluir a conta de{" "}
          <strong className="font-semibold">{user.name}</strong>?{" "}
          {isOwnProfile && "Você será desconectado após a exclusão."} Esta ação não pode ser
          desfeita.
        </p>
      </Modal>
    </ErrorBoundary>
  );
}
