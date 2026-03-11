import api from "@/shared/services/api";

/**
 * Lista todos os usuários com paginação (somente ADMIN).
 * @param {{ page?: number, limit?: number }} params
 * @returns {Promise<{ users: object[], total: number, page: number, limit: number, totalPages: number }>}
 */
export async function getUsers({ page = 1, limit = 20 } = {}) {
  const response = await api.get("/users", { params: { page, limit } });
  return response.data.data;
}

/**
 * Busca um usuário específico por ID.
 * @param {string} id - UUID do usuário
 * @returns {Promise<object>}
 */
export async function getUserById(id) {
  const response = await api.get(`/users/${id}`);
  return response.data.data;
}

/**
 * Atualiza dados de um usuário.
 * @param {string} id - UUID do usuário
 * @param {{ name?: string, email?: string, password?: string, role?: string }} data
 * @returns {Promise<object>}
 */
export async function updateUser(id, data) {
  const response = await api.put(`/users/${id}`, data);
  return response.data.data;
}

/**
 * Remove um usuário do sistema.
 * @param {string} id - UUID do usuário
 * @returns {Promise<void>}
 */
export async function deleteUser(id) {
  await api.delete(`/users/${id}`);
}
