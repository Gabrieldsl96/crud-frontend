import UserTable from "@/features/users/components/UserTable";
import ErrorBoundary from "@/shared/components/ErrorBoundary";

export const metadata = {
  title: "Usuários — CRUD Usuários",
};

/**
 * Página de listagem de usuários — Server Component (wrapper).
 */
export default function UsersPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Usuários</h1>
        <p className="text-gray-500 text-sm mt-1">
          Gerencie os usuários do sistema
        </p>
      </div>

      <ErrorBoundary
        fallback={
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <p className="text-red-600 font-medium">Erro ao carregar a lista de usuários.</p>
          </div>
        }
      >
        <UserTable />
      </ErrorBoundary>
    </div>
  );
}
