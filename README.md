# CRUD Usuários — Frontend

Frontend do sistema de gerenciamento de usuários, construído com Next.js 15 (App Router).

## Stack

- **Framework:** Next.js 15.5.12 (App Router)
- **Linguagem:** JavaScript (ES2020+)
- **HTTP Client:** Axios + TanStack Query v5
- **Estilização:** Tailwind CSS
- **Estado Global:** Zustand
- **Autenticação:** JWT via httpOnly cookie
- **Testes:** Vitest + React Testing Library
- **CI/CD:** GitHub Actions
- **Servidor Web:** NGINX (produção)

## Pré-requisitos

- Node.js 20+
- npm 9+
- Backend da API rodando em `http://localhost:3000`

## Instalação

```bash
npm install
```

## Configuração

Copie o `.env.example` para `.env.local` e preencha as variáveis:

```bash
cp .env.example .env.local
```

Variáveis obrigatórias:

- `NEXT_PUBLIC_API_URL` — URL da API backend (padrão: `http://localhost:3000`)
- `JWT_ACCESS_SECRET` — mesmo secret usado pelo backend para assinar os tokens

## Comandos

```bash
# Desenvolvimento
npm run dev

# Build de produção
npm run build

# Iniciar em produção
npm start

# Lint
npm run lint

# Testes
npm test

# Testes com cobertura
npm run test:coverage
```

## Docker

```bash
# Subir em produção com NGINX
docker-compose up -d
```

## Estrutura

Ver [documentacao.md](documentacao.md) para documentação detalhada de páginas e integrações.

## Segurança

- Tokens JWT armazenados exclusivamente em **httpOnly cookies** — nunca em localStorage
- Middleware Next.js com validação real do JWT via `jose`
- Refresh automático do token no interceptor Axios
- Headers de segurança configurados via `next.config.js` e NGINX
- Zero vulnerabilidades de dependências (`npm audit`)
