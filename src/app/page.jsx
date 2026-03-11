import { redirect } from "next/navigation";

/**
 * Página raiz — redireciona para /dashboard se logado, senão para /login.
 * Este é um Server Component.
 */
export default function HomePage() {
  redirect("/login");
}
