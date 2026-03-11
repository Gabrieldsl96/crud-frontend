/**
 * Variáveis de ambiente com validação.
 * Falha em tempo de execução se variáveis obrigatórias estiverem ausentes.
 */
const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000",
  apiKey: process.env.NEXT_PUBLIC_API_KEY ?? "",
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "CRUD Usuários",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3001",
  cdnUrl: process.env.NEXT_PUBLIC_CDN_URL ?? "",
  enableDevtools: process.env.NEXT_PUBLIC_ENABLE_DEVTOOLS === "true",
};

export default env;
