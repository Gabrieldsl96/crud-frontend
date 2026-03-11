import api from "@/shared/services/api";

/**
 * Registra um novo usuário.
 * @param {{ name: string, email: string, password: string, role?: string }} data
 * @returns {Promise<{ id: string, name: string, email: string, role: string }>}
 */
export async function register(data) {
  const response = await api.post("/auth/register", data);
  return response.data.data;
}

/**
 * Autentica o usuário e retorna os dados do usuário.
 * O access token é definido pelo backend via httpOnly cookie (Set-Cookie).
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ user: object, expiresIn: number }>}
 */
export async function login(credentials) {
  const response = await api.post("/auth/login", credentials);
  return response.data.data;
}

/**
 * Renova o access token usando o refresh token armazenado.
 * @param {string} token - Refresh token atual
 * @returns {Promise<{ accessToken: string, refreshToken: string, expiresIn: number }>}
 */
export async function refreshToken(token) {
  const response = await api.post("/auth/refresh", { refreshToken: token });
  return response.data.data;
}

/**
 * Encerra a sessão do usuário no servidor.
 * @returns {Promise<void>}
 */
export async function logout() {
  await api.post("/auth/logout");
}
