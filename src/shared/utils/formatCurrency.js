/**
 * Formata um número como moeda brasileira (BRL).
 * @param {number} value
 * @returns {string} Ex: "R$ 1.200,50"
 */
export function formatCurrency(value) {
  if (value == null) return "—";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}
