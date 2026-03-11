import RegisterForm from "@/features/auth/components/RegisterForm";

export const metadata = {
  title: "Cadastro — CRUD Usuários",
};

/**
 * Página de registro — Server Component (wrapper).
 */
export default function RegisterPage() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 w-full max-w-sm p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Criar conta</h1>
          <p className="text-gray-500 text-sm mt-1">Preencha os dados abaixo para se cadastrar</p>
        </div>
        <RegisterForm />
      </div>
    </main>
  );
}
