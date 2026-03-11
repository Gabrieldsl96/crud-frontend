"use client";

import { useState } from "react";
import Input from "@/shared/components/Input";
import Button from "@/shared/components/Button";
import { useCreateUser } from "../hooks/useUsers";
import useAuthStore from "@/features/auth/store/authStore";

/**
 * Formulário de cadastro de novo usuário.
 * @param {{ onSuccess: () => void, onCancel: () => void }} props
 */
export default function UserCreateForm({ onSuccess, onCancel }) {
  const currentUser = useAuthStore((state) => state.user);
  const isAdmin = currentUser?.role === "ADMIN";
  const isSuperAdmin = currentUser?.role === "SUPERADMIN";
  const canSetRole = isAdmin || isSuperAdmin;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");
  const [fieldErrors, setFieldErrors] = useState({});

  const { mutate: createUser, isPending, error } = useCreateUser();

  function validate() {
    const errors = {};
    if (name.trim().length < 2) errors.name = "Nome deve ter no mínimo 2 caracteres";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "E-mail inválido";
    if (!password) {
      errors.password = "Senha é obrigatória";
    } else if (password.length < 8) {
      errors.password = "Senha deve ter no mínimo 8 caracteres";
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_\-#])/.test(password)) {
      errors.password = "Senha deve conter: maiúscula, minúscula, número e caractere especial";
    }
    return errors;
  }

  function handleSubmit(e) {
    e.preventDefault();

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    createUser(
      { name, email, password, role: canSetRole ? role : "USER" },
      { onSuccess }
    );
  }

  const apiError = error?.response?.data?.error;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Input
        id="create-name"
        label="Nome"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        error={fieldErrors.name}
      />

      <Input
        id="create-email"
        label="E-mail"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        error={fieldErrors.email}
      />

      <Input
        id="create-password"
        label="Senha"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoComplete="new-password"
        error={fieldErrors.password}
      />

      {canSetRole && (
        <div className="flex flex-col gap-1">
          <label htmlFor="create-role" className="text-sm font-medium text-gray-700">
            Role
          </label>
          <select
            id="create-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="USER">Usuário</option>
            <option value="ADMIN">Administrador</option>
            {isSuperAdmin && <option value="SUPERADMIN">SuperAdmin</option>}
          </select>
        </div>
      )}

      {apiError && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <p className="text-red-600 text-sm" role="alert">
            {apiError}
          </p>
        </div>
      )}

      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isPending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Cadastrando..." : "Cadastrar"}
        </Button>
      </div>
    </form>
  );
}
