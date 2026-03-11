"use client";

import { formatDateTime } from "@/shared/utils/formatDate";
import { ROLE_LABELS } from "@/shared/constants";
import Button from "@/shared/components/Button";

/**
 * Cartão de usuário exibindo informações resumidas.
 * @param {{ user: object, onEdit: (user: object) => void, onDelete: (user: object) => void, canEdit: boolean, canDelete: boolean }} props
 */
export default function UserCard({ user, onEdit, onDelete, canEdit, canDelete }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-sm uppercase">
            {user.name?.charAt(0) ?? "?"}
          </div>
          <div>
            <p className="font-semibold text-gray-800 text-sm">{user.name}</p>
            <p className="text-gray-500 text-xs">{user.email}</p>
          </div>
        </div>
        <span
          className={`text-xs font-medium px-2 py-1 rounded-full ${
            user.role === "SUPERADMIN"
              ? "bg-red-100 text-red-700"
              : user.role === "ADMIN"
              ? "bg-purple-100 text-purple-700"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          {ROLE_LABELS[user.role] ?? user.role}
        </span>
      </div>

      <div className="text-xs text-gray-400 border-t pt-2">
        <p>Criado em: {formatDateTime(user.createdAt)}</p>
        <p>Atualizado: {formatDateTime(user.updatedAt)}</p>
      </div>

      {(canEdit || canDelete) && (
        <div className="flex gap-2 pt-1">
          {canEdit && (
            <Button variant="secondary" onClick={() => onEdit(user)} className="flex-1 text-xs">
              Editar
            </Button>
          )}
          {canDelete && (
            <Button variant="danger" onClick={() => onDelete(user)} className="flex-1 text-xs">
              Excluir
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
