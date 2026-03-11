"use client";

import useAuthStore from "@/features/auth/store/authStore";
import { formatDateTime } from "@/shared/utils/formatDate";
import { ROLE_LABELS } from "@/shared/constants";
import Link from "next/link";

/**
 * Página de dashboard — exibe informações do usuário logado.
 */
export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPERADMIN";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          Bem-vindo, <strong>{user?.name}</strong>!
        </p>
      </div>

      {/* Card do usuário logado */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-md">
        <h2 className="font-semibold text-gray-700 mb-4 text-sm uppercase tracking-wide">
          Meu perfil
        </h2>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl uppercase">
            {user?.name?.charAt(0) ?? "?"}
          </div>
          <div>
            <p className="font-semibold text-gray-800">{user?.name}</p>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <span
              className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-1 ${
                user?.role === "SUPERADMIN"
                  ? "bg-red-100 text-red-700"
                  : user?.role === "ADMIN"
                  ? "bg-purple-100 text-purple-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {ROLE_LABELS[user?.role] ?? user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
        {isAdmin && (
        <Link
          href="/users"
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition-shadow group"
        >
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-800 text-sm">Usuários</h3>
          <p className="text-gray-400 text-xs mt-1">Gerenciar todos os usuários</p>
        </Link>
        )}

        <Link
          href={`/users/${user?.id}`}
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition-shadow group"
        >
          <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center mb-3 group-hover:bg-green-100 transition-colors">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-800 text-sm">Meu perfil</h3>
          <p className="text-gray-400 text-xs mt-1">Editar minhas informações</p>
        </Link>
      </div>
    </div>
  );
}
