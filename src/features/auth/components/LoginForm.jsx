"use client";

import Link from "next/link";
import Input from "@/shared/components/Input";
import Button from "@/shared/components/Button";
import { useLogin } from "../hooks/useAuth";

/**
 * Formulário de login — apenas UI.
 */
export default function LoginForm() {
  const { email, setEmail, password, setPassword, handleLogin, loading, error, fieldErrors } =
    useLogin();

  return (
    <form onSubmit={handleLogin} noValidate className="flex flex-col gap-4">
      <Input
        id="email"
        label="E-mail"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="seu@email.com"
        autoComplete="email"
        required
        error={fieldErrors.email}
      />

      <Input
        id="password"
        label="Senha"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Sua senha"
        autoComplete="current-password"
        required
        error={fieldErrors.password}
      />

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <p className="text-red-600 text-sm" role="alert">
            {error}
          </p>
        </div>
      )}

      <Button type="submit" disabled={loading} className="w-full mt-2">
        {loading ? "Entrando..." : "Entrar"}
      </Button>

      <p className="text-center text-sm text-gray-500">
        Não tem conta?{" "}
        <Link href="/register" className="text-blue-600 hover:underline font-medium">
          Cadastre-se
        </Link>
      </p>
    </form>
  );
}
