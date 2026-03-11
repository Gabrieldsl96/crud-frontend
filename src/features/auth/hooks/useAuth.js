"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "../services/auth.service";
import useAuthStore from "../store/authStore";
import { validateLogin } from "../validations/auth.validation";

/**
 * Hook de lógica do formulário de login.
 */
export function useLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const setUser = useAuthStore((state) => state.setUser);
  const router = useRouter();

  async function handleLogin(e) {
    if (e?.preventDefault) e.preventDefault();

    const errors = validateLogin({ email, password });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    try {
      setLoading(true);
      setError(null);
      const data = await login({ email, password });
      setUser(data.user, { accessToken: data.accessToken, refreshToken: data.refreshToken });
      document.cookie = `accessToken=${data.accessToken}; path=/; SameSite=Strict`;
      router.push("/dashboard");
    } catch (err) {
      if (!err.response) {
        setError("Não foi possível conectar ao servidor. Tente novamente.");
      } else if (err.response.status === 429) {
        setError("Muitas tentativas. Tente novamente em 1 minuto.");
      } else {
        setError(err.response?.data?.error ?? "E-mail ou senha inválidos.");
      }
    } finally {
      setLoading(false);
    }
  }

  return { email, setEmail, password, setPassword, handleLogin, loading, error, fieldErrors };
}

/**
 * Hook de lógica do logout.
 */
export function useLogout() {
  const clearUser = useAuthStore((state) => state.clearUser);
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    try {
      setLoading(true);
      const { logout } = await import("../services/auth.service");
      await logout();
    } catch {
      // ignora erros de rede no logout
    } finally {
      clearUser();
      document.cookie = "accessToken=; path=/; max-age=0";
      setLoading(false);
      router.push("/login");
    }
  }

  return { handleLogout, loading };
}
