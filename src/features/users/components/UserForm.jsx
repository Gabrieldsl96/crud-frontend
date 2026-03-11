"use client";

import { useState, useEffect } from "react";
import Input from "@/shared/components/Input";
import Button from "@/shared/components/Button";
import { useUpdateUser } from "../hooks/useUsers";
import useAuthStore from "@/features/auth/store/authStore";

/**
 * Formulário de edição de usuário.
 * @param {{ user: object, onSuccess: () => void, onCancel: () => void }} props
 */
export default function UserForm({ user, onSuccess, onCancel }) {
  const currentUser = useAuthStore((state) => state.user);
  const isAdmin = currentUser?.role === "ADMIN";

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(user?.role ?? "USER");
  const [fieldErrors, setFieldErrors] = useState({});

  const { mutate: update, isPending, error } = useUpdateUser();

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setRole(user.role);
      setPassword("");
    }
  }, [user]);

  function validate() {
    const errors = {};
    if (name.trim().length < 2) errors.name = "Nome deve ter no mínimo 2 caracteres";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "E-mail inválido";
    if (password && password.length < 8) errors.password = "Senha deve ter no mínimo 8 caracteres";
    if (
      password &&
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_\-#])/.test(password)
    ) {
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

    const data = { name, email };
    if (password) data.password = password;
    if (isAdmin) data.role = role;

    update(
      { id: user.id, data },
      {
        onSuccess: () => {
          onSuccess();
        },
      }
    );
  }

  const apiError = error?.response?.data?.error;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Input
        id="edit-name"
        label="Nome"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        error={fieldErrors.name}
      />

      <Input
        id="edit-email"
        label="E-mail"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        error={fieldErrors.email}
      />

      <Input
        id="edit-password"
        label="Nova senha (deixe em branco para manter)"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Nova senha (opcional)"
        autoComplete="new-password"
        error={fieldErrors.password}
      />

      {isAdmin && (
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-role" className="text-sm font-medium text-gray-700">
            Role
          </label>
          <select
            id="edit-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="USER">Usuário</option>
            <option value="ADMIN">Administrador</option>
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

      <div className="flex gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending} className="flex-1">
          {isPending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
