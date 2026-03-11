"use client";

import Link from "next/link";
import Input from "@/shared/components/Input";
import Button from "@/shared/components/Button";
import { useRegister } from "../hooks/useRegister";

/**
 * Formulário de registro — apenas UI.
 */
export default function RegisterForm() {
  const {
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    handleRegister,
    loading,
    error,
    fieldErrors,
  } = useRegister();

  return (
    <form onSubmit={handleRegister} noValidate className="flex flex-col gap-4">
      <Input
        id="name"
        label="Nome completo"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="João Silva"
        autoComplete="name"
        required
        error={fieldErrors.name}
      />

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
        placeholder="Mínimo 8 chars, ex: Senha@123"
        autoComplete="new-password"
        required
        error={fieldErrors.password}
      />

      <p className="text-xs text-gray-400">
        A senha deve conter: maiúscula, minúscula, número e caractere especial (@$!%*?&_-#)
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <p className="text-red-600 text-sm" role="alert">
            {error}
          </p>
        </div>
      )}

      <Button type="submit" disabled={loading} className="w-full mt-2">
        {loading ? "Cadastrando..." : "Criar conta"}
      </Button>

      <p className="text-center text-sm text-gray-500">
        Já tem conta?{" "}
        <Link href="/login" className="text-blue-600 hover:underline font-medium">
          Fazer login
        </Link>
      </p>
    </form>
  );
}
