/**
 * Formata uma data ISO para exibição no formato brasileiro.
 * @param {string} isoDate - Data no formato ISO 8601
 * @returns {string} Data formatada (ex: "10/03/2026")
 */
export function formatDate(isoDate) {
  if (!isoDate) return "—";
  return new Date(isoDate).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/**
 * Formata uma data ISO para exibição com data e hora.
 * @param {string} isoDate - Data no formato ISO 8601
 * @returns {string} Data e hora formatadas (ex: "10/03/2026 14:00")
 */
export function formatDateTime(isoDate) {
  if (!isoDate) return "—";
  return new Date(isoDate).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
