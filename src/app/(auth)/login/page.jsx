import LoginForm from "@/features/auth/components/LoginForm";

export const metadata = {
  title: "Login — CRUD Usuários",
};

/**
 * Página de login — Server Component (wrapper).
 */
export default function LoginPage() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 w-full max-w-sm p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Bem-vindo</h1>
          <p className="text-gray-500 text-sm mt-1">Entre na sua conta para continuar</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
