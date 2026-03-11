import Link from "next/link";

/**
 * Página 404 personalizada — Server Component.
 */
export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-gray-50">
      <div className="bg-white rounded-xl shadow-sm border p-8 text-center max-w-md w-full">
        <p className="text-6xl font-bold text-blue-600 mb-4">404</p>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Página não encontrada</h2>
        <p className="text-gray-500 text-sm mb-6">
          A página que você está procurando não existe ou foi movida.
        </p>
        <Link
          href="/dashboard"
          className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
