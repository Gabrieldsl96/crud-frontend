"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { register } from "../services/auth.service";
import { validateRegister } from "../validations/auth.validation";

/**
 * Hook de lógica do formulário de registro.
 */
export function useRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const router = useRouter();

  async function handleRegister(e) {
    if (e?.preventDefault) e.preventDefault();

    const errors = validateRegister({ name, email, password });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    try {
      setLoading(true);
      setError(null);
      await register({ name, email, password, role: "USER" });
      router.push("/login?registered=true");
    } catch (err) {
      if (!err.response) {
        setError("Não foi possível conectar ao servidor. Tente novamente.");
      } else if (err.response.status === 409) {
        setError("E-mail já cadastrado.");
      } else if (err.response.status === 400) {
        const details = err.response.data?.details;
        if (details?.length > 0) {
          const mapped = {};
          details.forEach((d) => {
            mapped[d.field] = d.message;
          });
          setFieldErrors(mapped);
        } else {
          setError("Dados inválidos. Verifique os campos.");
        }
      } else {
        setError("Erro ao criar conta. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  }

  return { name, setName, email, setEmail, password, setPassword, handleRegister, loading, error, fieldErrors };
}
