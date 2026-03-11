# Documentação do Frontend — CRUD Usuários

> Framework: Next.js 15.5.12 (App Router)
> Base URL (dev): `http://localhost:3001`
> API Backend: `http://localhost:3000` — ver `NEXT_PUBLIC_API_URL`

---

## Sumário

- [Páginas Públicas](#páginas-públicas)
- [Autenticação](#autenticação)
- [Área Protegida (Dashboard)](#área-protegida-dashboard)
- [Integrações com a API](#integrações-com-a-api)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Estrutura de Arquivos](#estrutura-de-arquivos)

---

## Páginas Públicas

### `/` — Raiz

Redireciona automaticamente para `/login`.

**Tipo:** Server Component  
**Acesso:** Público  
**Arquivo:** `src/app/page.jsx`

---

### `/not-found` — Página 404

Exibida automaticamente quando uma rota não é encontrada.

**Tipo:** Server Component  
**Acesso:** Público  
**Arquivo:** `src/app/not-found.jsx`

---

## Autenticação

### `/login` — Login

Formulário de autenticação do usuário.

**Tipo:** Server Component (wrapper) + Client Component (formulário)  
**Acesso:** Público — redireciona para `/dashboard` após login  
**Arquivo:** `src/app/(auth)/login/page.jsx`  
**Componente:** `src/features/auth/components/LoginForm.jsx`  
**Hook:** `src/features/auth/hooks/useAuth.js` → `useLogin()`

**Campos do formulário:**

| Campo      | Tipo     | Validação                        |
| ---------- | -------- | -------------------------------- |
| `email`    | email    | Obrigatório, formato válido      |
| `password` | password | Obrigatório, mínimo 8 caracteres |

**Integração com a API:**

- `POST /auth/login` — envia credenciais, recebe `{ user, accessToken, refreshToken }` no body
- Sucesso (200): salva `accessToken` + `refreshToken` no Zustand (`sessionStorage`), seta cookie `accessToken` para o middleware, redireciona para `/dashboard`
- Erro 401: exibe "E-mail ou senha inválidos."
- Erro 429: exibe "Muitas tentativas. Tente novamente em 1 minuto."
- Sem resposta (rede): exibe "Não foi possível conectar ao servidor."

---

### `/register` — Cadastro

Formulário de criação de conta.

**Tipo:** Server Component (wrapper) + Client Component (formulário)  
**Acesso:** Público  
**Arquivo:** `src/app/(auth)/register/page.jsx`  
**Componente:** `src/features/auth/components/RegisterForm.jsx`  
**Hook:** `src/features/auth/hooks/useRegister.js` → `useRegister()`

**Campos do formulário:**

| Campo      | Tipo     | Validação                                                          |
| ---------- | -------- | ------------------------------------------------------------------ |
| `name`     | text     | Obrigatório, mín. 2, máx. 100 caracteres                           |
| `email`    | email    | Obrigatório, formato válido                                        |
| `password` | password | Obrigatório, mín. 8 chars, maiúscula, minúscula, número e especial |

**Integração com a API:**

- `POST /auth/register` — cria conta com role `USER`, redireciona para `/login?registered=true`
- Erro 409: exibe "E-mail já cadastrado."
- Erro 400: exibe erros de campo retornados pela API
- Sem resposta (rede): exibe "Não foi possível conectar ao servidor."

---

## Área Protegida (Dashboard)

> Todas as páginas abaixo exigem autenticação. O middleware (`src/middleware.js`) valida o JWT antes de renderizar. Usuários não autenticados são redirecionados para `/login`.

### `/dashboard` — Painel principal

Visão geral com informações do usuário logado e atalhos rápidos.

**Tipo:** Client Component  
**Arquivo:** `src/app/(dashboard)/dashboard/page.jsx`

**Dados:**

- Usuário logado via Zustand (`authStore`)

**Ações disponíveis:**

- Link para `/users` (listar usuários)
- Link para `/users/:id` (perfil do próprio usuário)

---

### `/users` — Lista de Usuários

Listagem paginada de usuários. Todos os usuários autenticados podem visualizar.  
Operações de edição e exclusão respeitam as regras da API (USER edita/deleta apenas o próprio).

**Tipo:** Server Component (wrapper) + Client Component (tabela)  
**Arquivo:** `src/app/(dashboard)/users/page.jsx`  
**Componente:** `src/features/users/components/UserTable.jsx`  
**Componente:** `src/features/users/components/UserCard.jsx`  
**Hook:** `src/features/users/hooks/useUsers.js` → `useUsers()`  
**Store:** `src/features/users/store/usersStore.js`

**Query params:**

| Param   | Tipo   | Padrão | Descrição        |
| ------- | ------ | ------ | ---------------- |
| `page`  | number | `1`    | Página atual     |
| `limit` | number | `20`   | Itens por página |

**Integração com a API:**

- `GET /users?page=1&limit=20` — lista paginada (requer auth; ADMIN vê todos)
- `PUT /users/:id` — editar usuário via modal `UserForm`
- `DELETE /users/:id` — excluir usuário via modal de confirmação

**Permissões de UI:**

| Ação    | USER                       | ADMIN         |
| ------- | -------------------------- | ------------- |
| Ver     | ✅ (requer ADMIN na API)   | ✅            |
| Editar  | ✅ (apenas próprio perfil) | ✅ (qualquer) |
| Excluir | ✅ (apenas próprio perfil) | ✅ (qualquer) |

---

### `/users/:id` — Perfil Individual

Detalhe completo de um usuário com opções de edição e exclusão.

**Tipo:** Client Component  
**Arquivo:** `src/app/(dashboard)/users/[id]/page.jsx`

**Integração com a API:**

- `GET /users/:id` — busca dados do usuário
- `PUT /users/:id` — edita via modal
- `DELETE /users/:id` — exclui (próprio perfil redireciona para `/login`)

---

## Integrações com a API

Todas as chamadas HTTP passam pelo cliente Axios em `src/shared/services/api.js`.

### Interceptors configurados

| Interceptor     | Comportamento                                                                              |
| --------------- | ------------------------------------------------------------------------------------------ |
| Request         | Injeta `Authorization: Bearer <accessToken>` lido do Zustand (`authStore.getState()`)      |
| Response (401)  | Envia `{ refreshToken }` no body para `POST /auth/refresh`, atualiza o store e repete (1x) |
| Response (401)  | Rotas `/auth/*` ignoradas no interceptor — erros de credenciais propagam diretamente       |
| Response (erro) | Rejeita a promise para tratamento no hook/serviço                                          |

### Endpoints consumidos

| Método | Rota             | Usado em                                            |
| ------ | ---------------- | --------------------------------------------------- |
| POST   | `/auth/login`    | `auth.service.js` / `LoginForm`                     |
| POST   | `/auth/register` | `auth.service.js` / `RegisterForm`                  |
| POST   | `/auth/refresh`  | Interceptor Axios (automático)                      |
| POST   | `/auth/logout`   | `auth.service.js` / `useLogout()`                   |
| GET    | `/users`         | `users.service.js` / `UserTable`                    |
| GET    | `/users/:id`     | `users.service.js` / `UserProfilePage`              |
| PUT    | `/users/:id`     | `users.service.js` / `UserForm`                     |
| DELETE | `/users/:id`     | `users.service.js` / `UserTable`, `UserProfilePage` |

---

## Variáveis de Ambiente

| Variável                      | Escopo   | Descrição                             |
| ----------------------------- | -------- | ------------------------------------- |
| `NEXT_PUBLIC_API_URL`         | Browser  | URL da API para Client Components     |
| `API_URL`                     | Servidor | URL da API para Server Components     |
| `JWT_ACCESS_SECRET`           | Servidor | Secret para validar JWT no middleware |
| `NEXT_PUBLIC_APP_NAME`        | Browser  | Nome da aplicação                     |
| `NEXT_PUBLIC_APP_URL`         | Browser  | URL do frontend                       |
| `NEXT_PUBLIC_CDN_URL`         | Browser  | URL da CDN para assets em produção    |
| `NEXT_PUBLIC_ENABLE_DEVTOOLS` | Browser  | Habilita ReactQuery Devtools em dev   |

---

## Estrutura de Arquivos

```
src/
├── app/
│   ├── layout.jsx               # Root layout com QueryClientProvider
│   ├── page.jsx                 # Redireciona para /login
│   ├── globals.css              # Tailwind base + variáveis CSS
│   ├── error.jsx                # Error Boundary global
│   ├── not-found.jsx            # Página 404
│   ├── (auth)/
│   │   ├── login/page.jsx
│   │   └── register/page.jsx
│   └── (dashboard)/
│       ├── layout.jsx           # Navbar + layout protegido
│       ├── dashboard/page.jsx
│       └── users/
│           ├── page.jsx
│           └── [id]/page.jsx
├── features/
│   ├── auth/
│   │   ├── components/          # LoginForm, RegisterForm
│   │   ├── hooks/               # useAuth (useLogin, useLogout), useRegister
│   │   ├── services/            # auth.service.js
│   │   ├── store/               # authStore.js (Zustand + sessionStorage)
│   │   └── validations/         # auth.validation.js
│   └── users/
│       ├── components/          # UserCard, UserForm, UserTable
│       ├── hooks/               # useUsers, useUser, useUpdateUser, useDeleteUser
│       ├── services/            # users.service.js
│       └── store/               # usersStore.js (Zustand — estado de modais)
├── shared/
│   ├── components/              # Button, Input, Modal, ErrorBoundary
│   ├── constants/               # ROLES, ROLE_LABELS, PAGINATION_DEFAULTS
│   ├── services/                # api.js (Axios + interceptors)
│   └── utils/                   # formatDate.js, formatCurrency.js
├── config/
│   └── env.js                   # Variáveis de ambiente validadas
├── middleware.js                 # Validação JWT com jose
└── test-setup.js                 # Setup do @testing-library/jest-dom
```
