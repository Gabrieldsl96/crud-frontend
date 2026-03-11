import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUsers, getUserById, updateUser, deleteUser } from "../services/users.service";
import { register } from "@/features/auth/services/auth.service";

/**
 * Hook para listar usuários paginados (ADMIN only).
 * @param {{ page?: number, limit?: number }} params
 */
export function useUsers({ page = 1, limit = 20 } = {}) {
  return useQuery({
    queryKey: ["users", page, limit],
    queryFn: () => getUsers({ page, limit }),
  });
}

/**
 * Hook para buscar um usuário pelo ID.
 * @param {string} id
 */
export function useUser(id) {
  return useQuery({
    queryKey: ["users", id],
    queryFn: () => getUserById(id),
    enabled: !!id,
  });
}

/**
 * Hook para atualizar um usuário com invalidação de cache.
 */
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateUser(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["users", id] });
    },
  });
}

/**
 * Hook para criar um novo usuário.
 * Registra via POST /auth/register e, se role != USER, faz PUT para atribuir a role.
 */
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, email, password, role }) => {
      const newUser = await register({ name, email, password });
      if (role && role !== "USER") {
        await updateUser(newUser.id, { role });
      }
      return newUser;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

/**
 * Hook para deletar um usuário com invalidação de cache.
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}
