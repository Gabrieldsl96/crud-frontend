/**
 * Valida os campos do formulário de login.
 * @param {{ email: string, password: string }} data
 * @returns {{ email?: string, password?: string }}
 */
export function validateLogin({ email, password }) {
  const errors = {};

  if (!email || !email.trim()) {
    errors.email = "E-mail é obrigatório";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "E-mail inválido";
  }

  if (!password || !password.trim()) {
    errors.password = "Senha é obrigatória";
  } else if (password.length < 8) {
    errors.password = "Senha deve ter no mínimo 8 caracteres";
  }

  return errors;
}

/**
 * Valida os campos do formulário de registro.
 * @param {{ name: string, email: string, password: string }} data
 * @returns {{ name?: string, email?: string, password?: string }}
 */
export function validateRegister({ name, email, password }) {
  const errors = {};

  if (!name || !name.trim()) {
    errors.name = "Nome é obrigatório";
  } else if (name.trim().length < 2) {
    errors.name = "Nome deve ter no mínimo 2 caracteres";
  } else if (name.trim().length > 100) {
    errors.name = "Nome deve ter no máximo 100 caracteres";
  }

  if (!email || !email.trim()) {
    errors.email = "E-mail é obrigatório";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "E-mail inválido";
  }

  if (!password || !password.trim()) {
    errors.password = "Senha é obrigatória";
  } else if (password.length < 8) {
    errors.password = "Senha deve ter no mínimo 8 caracteres";
  } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_\-#])/.test(password)) {
    errors.password = "Senha deve conter: maiúscula, minúscula, número e caractere especial (@$!%*?&_-#)";
  }

  return errors;
}
