# 📚 Documentação da API — API de Usuários

> **Base URL:** `http://localhost:3000` > **Documentação interativa:** `http://localhost:3000/api-docs` (apenas desenvolvimento)
> **Schema OpenAPI:** `http://localhost:3000/swagger.json`

### Modelo de autenticação em 2 camadas

Toda requisição à API passa por duas verificações independentes:

| Camada          | Header                        | Propósito                                                                                                                                                                                       |
| --------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1 — App**     | `X-API-Key: sk-<key>`         | Identifica a **aplicação** (frontend, app mobile, backend parceiro) que está fazendo a chamada. Obrigatória em **todos** os endpoints exceto `/health`, `/ready`, `/metrics` e `/swagger.json`. |
| **2 — Usuário** | `Authorization: Bearer <jwt>` | Identifica **quem** está logado. Obrigatória apenas nas rotas protegidas (todas exceto `/auth/register` e `/auth/login`).                                                                       |

> **Nota:** A API Key não substitui o JWT. Ambos são necessários juntos nas rotas protegidas.

---

## Sumário

- [Autenticação](#autenticação)
  - [POST /auth/register](#post-authregister)
  - [POST /auth/login](#post-authlogin)
  - [POST /auth/refresh](#post-authrefresh)
  - [POST /auth/logout](#post-authlogout)
- [Usuários](#usuários)
  - [GET /users](#get-users)
  - [GET /users/:id](#get-usersid)
  - [PUT /users/:id](#put-usersid)
  - [DELETE /users/:id](#delete-usersid)
- [Health & Metrics](#health--metrics)
- [Webhooks](#webhooks)
- [API Keys](#api-keys)
- [Roles e Permissões](#roles-e-permissões)

---

## Autenticação

### POST `/auth/register`

Registra um novo usuário. **Sempre cria com role `USER`** — o campo `role` é ignorado. Requer X-API-Key para identificar a aplicação, mas **não requer JWT**.

**Headers:**

| Header         | Obrigatório | Descrição            |
| -------------- | ----------- | -------------------- |
| `X-API-Key`    | ✅          | API Key da aplicação |
| `Content-Type` | ✅          | `application/json`   |

**Body:**

```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "Senha@Forte123"
}
```

| Campo      | Tipo     | Obrigatório | Descrição                                                                                    |
| ---------- | -------- | ----------- | -------------------------------------------------------------------------------------------- |
| `name`     | `string` | ✅          | Mínimo 2, máximo 100 caracteres                                                              |
| `email`    | `string` | ✅          | E-mail válido                                                                                |
| `password` | `string` | ✅          | Mínimo 8 chars, deve conter maiúscula, minúscula, número e caractere especial (`@$!%*?&_-#`) |

**Respostas:**

| Status | Descrição                               |
| ------ | --------------------------------------- |
| `201`  | Usuário criado com sucesso              |
| `400`  | Dados inválidos (validação Zod)         |
| `401`  | X-API-Key ausente ou inválida           |
| `409`  | E-mail já cadastrado                    |
| `429`  | Rate limit atingido (10 req/min por IP) |

**Resposta 201:**

```json
{
  "success": true,
  "data": {
    "id": "a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b",
    "name": "João Silva",
    "email": "joao@email.com",
    "role": "USER",
    "createdAt": "2026-03-10T14:00:00.000Z",
    "updatedAt": "2026-03-10T14:00:00.000Z"
  },
  "message": "Usuário criado com sucesso"
}
```

**Resposta 400:**

```json
{
  "success": false,
  "error": "Dados inválidos",
  "details": [
    { "field": "email", "message": "E-mail inválido" },
    {
      "field": "password",
      "message": "Senha deve conter: maiúscula, minúscula, número e caractere especial"
    }
  ]
}
```

**Resposta 409:**

```json
{
  "success": false,
  "error": "E-mail já cadastrado"
}
```

---

### POST `/auth/login`

Autentica o usuário e retorna access token (15min) e refresh token (7d). Requer X-API-Key, mas **não requer JWT**.

**Headers:**

| Header         | Obrigatório | Descrição            |
| -------------- | ----------- | -------------------- |
| `X-API-Key`    | ✅          | API Key da aplicação |
| `Content-Type` | ✅          | `application/json`   |

**Body:**

```json
{
  "email": "joao@email.com",
  "password": "Senha@Forte123"
}
```

**Respostas:**

| Status | Descrição                                           |
| ------ | --------------------------------------------------- |
| `200`  | Login realizado com sucesso                         |
| `400`  | Dados inválidos                                     |
| `401`  | X-API-Key ausente/inválida ou credenciais inválidas |
| `429`  | Rate limit atingido (10 req/min por IP)             |

**Resposta 200:**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 900,
    "user": {
      "id": "a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b",
      "name": "João Silva",
      "email": "joao@email.com",
      "role": "USER"
    }
  },
  "message": "Login realizado com sucesso"
}
```

**Resposta 401:**

```json
{
  "success": false,
  "error": "Credenciais inválidas"
}
```

---

### POST `/auth/refresh`

Renova o access token usando o refresh token. O refresh token anterior é invalidado e um novo é emitido.

**Headers:**

| Header         | Obrigatório | Descrição            |
| -------------- | ----------- | -------------------- |
| `X-API-Key`    | ✅          | API Key da aplicação |
| `Content-Type` | ✅          | `application/json`   |

**Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Respostas:**

| Status | Descrição                                             |
| ------ | ----------------------------------------------------- |
| `200`  | Tokens renovados com sucesso                          |
| `400`  | RefreshToken ausente                                  |
| `401`  | X-API-Key ausente/inválida ou token expirado/revogado |

**Resposta 200:**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 900
  },
  "message": "Tokens renovados com sucesso"
}
```

---

### POST `/auth/logout`

> 🔒 Requer X-API-Key + JWT

Encerra a sessão do usuário revogando o refresh token armazenado.

**Headers:**

| Header          | Obrigatório | Descrição              |
| --------------- | ----------- | ---------------------- |
| `X-API-Key`     | ✅          | API Key da aplicação   |
| `Authorization` | ✅          | `Bearer <accessToken>` |

**Respostas:**

| Status | Descrição                                          |
| ------ | -------------------------------------------------- |
| `200`  | Logout realizado com sucesso                       |
| `401`  | X-API-Key ausente/inválida ou JWT ausente/inválido |

**Resposta 200:**

```json
{
  "success": true,
  "data": null,
  "message": "Logout realizado com sucesso"
}
```

---

## Usuários

### GET `/users`

> 🔒 Requer X-API-Key + JWT | 🛡️ Somente ADMIN ou SUPERADMIN

Lista todos os usuários com paginação.

**Headers:**

| Header          | Obrigatório | Descrição              |
| --------------- | ----------- | ---------------------- |
| `X-API-Key`     | ✅          | API Key da aplicação   |
| `Authorization` | ✅          | `Bearer <accessToken>` |

**Query Params:**

| Param   | Tipo     | Padrão | Descrição                           |
| ------- | -------- | ------ | ----------------------------------- |
| `page`  | `number` | `1`    | Página atual (mín: 1)               |
| `limit` | `number` | `20`   | Itens por página (mín: 1, máx: 100) |

**Respostas:**

| Status | Descrição                                          |
| ------ | -------------------------------------------------- |
| `200`  | Lista retornada com sucesso                        |
| `401`  | X-API-Key ausente/inválida ou JWT ausente/inválido |
| `403`  | Acesso negado — requer role ADMIN ou SUPERADMIN    |

**Resposta 200:**

```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b",
        "name": "João Silva",
        "email": "joao@email.com",
        "role": "USER",
        "createdAt": "2026-03-10T14:00:00.000Z",
        "updatedAt": "2026-03-10T14:00:00.000Z"
      }
    ],
    "total": 42,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  },
  "message": "Usuários listados com sucesso"
}
```

---

### GET `/users/:id`

> 🔒 Requer X-API-Key + JWT

Busca um usuário específico pelo ID. Qualquer usuário autenticado pode acessar qualquer perfil.

**Headers:**

| Header          | Obrigatório | Descrição              |
| --------------- | ----------- | ---------------------- |
| `X-API-Key`     | ✅          | API Key da aplicação   |
| `Authorization` | ✅          | `Bearer <accessToken>` |

**Params:** `id` — UUID do usuário

**Respostas:**

| Status | Descrição                 |
| ------ | ------------------------- |
| `200`  | Usuário encontrado        |
| `401`  | Token ausente ou inválido |
| `404`  | Usuário não encontrado    |

**Resposta 200:**

```json
{
  "success": true,
  "data": {
    "id": "a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b",
    "name": "João Silva",
    "email": "joao@email.com",
    "role": "USER",
    "createdAt": "2026-03-10T14:00:00.000Z",
    "updatedAt": "2026-03-10T14:00:00.000Z"
  },
  "message": "Usuário encontrado"
}
```

**Resposta 404:**

```json
{
  "success": false,
  "error": "Usuário não encontrado"
}
```

---

### PUT `/users/:id`

> 🔒 Requer X-API-Key + JWT

Atualiza dados de um usuário. Ao menos um campo deve ser informado.

**Regras de autorização:**

- **USER:** só pode editar a própria conta; não pode alterar `role`
- **ADMIN:** pode editar qualquer usuário e alterar `role` (exceto para `SUPERADMIN`)
- **SUPERADMIN:** pode editar qualquer usuário e atribuir qualquer `role`, incluindo `SUPERADMIN`

**Headers:**

| Header          | Obrigatório | Descrição              |
| --------------- | ----------- | ---------------------- |
| `X-API-Key`     | ✅          | API Key da aplicação   |
| `Authorization` | ✅          | `Bearer <accessToken>` |
| `Content-Type`  | ✅          | `application/json`     |

**Params:** `id` — UUID do usuário

**Body (ao menos um campo obrigatório):**

```json
{
  "name": "João Atualizado",
  "email": "novoemail@email.com",
  "password": "NovaSenha@456",
  "role": "ADMIN"
}
```

| Campo      | Tipo     | Obrigatório | Restrição                                                              |
| ---------- | -------- | ----------- | ---------------------------------------------------------------------- |
| `name`     | `string` | ❌          | Mín: 2, máx: 100                                                       |
| `email`    | `string` | ❌          | E-mail válido e único                                                  |
| `password` | `string` | ❌          | Mesmas regras do registro                                              |
| `role`     | `string` | ❌          | `USER`, `ADMIN` ou `SUPERADMIN` — apenas ADMIN/SUPERADMIN pode alterar |

**Respostas:**

| Status | Descrição                                                  |
| ------ | ---------------------------------------------------------- |
| `200`  | Usuário atualizado com sucesso                             |
| `400`  | Dados inválidos ou body vazio                              |
| `401`  | Não autenticado                                            |
| `403`  | Sem permissão (USER tentando editar outro ou alterar role) |
| `404`  | Usuário não encontrado                                     |
| `409`  | Novo e-mail já está em uso                                 |

**Resposta 200:**

```json
{
  "success": true,
  "data": {
    "id": "a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b",
    "name": "João Atualizado",
    "email": "novoemail@email.com",
    "role": "USER",
    "createdAt": "2026-03-10T14:00:00.000Z",
    "updatedAt": "2026-03-10T15:30:00.000Z"
  },
  "message": "Usuário atualizado com sucesso"
}
```

---

### DELETE `/users/:id`

> 🔒 Requer X-API-Key + JWT

Remove um usuário do sistema.

**Regras de autorização:**

- **USER:** só pode deletar a própria conta
- **ADMIN / SUPERADMIN:** pode deletar qualquer usuário

**Headers:**

| Header          | Obrigatório | Descrição              |
| --------------- | ----------- | ---------------------- |
| `X-API-Key`     | ✅          | API Key da aplicação   |
| `Authorization` | ✅          | `Bearer <accessToken>` |

**Params:** `id` — UUID do usuário

**Respostas:**

| Status | Descrição                               |
| ------ | --------------------------------------- |
| `204`  | Usuário removido com sucesso (sem body) |
| `401`  | Não autenticado                         |
| `403`  | Sem permissão para deletar este usuário |
| `404`  | Usuário não encontrado                  |

---

## Health & Metrics

### GET `/health`

Verifica se o servidor está ativo. Não requer autenticação.

**Resposta 200:**

```json
{
  "status": "ok",
  "timestamp": "2026-03-10T14:00:00.000Z"
}
```

---

### GET `/ready`

Verifica se o servidor está pronto para receber tráfego (banco + Redis). Usado pelo K8s readinessProbe.

**Resposta 200:**

```json
{
  "status": "ready",
  "db": "ok",
  "redis": "ok"
}
```

**Resposta 503 (banco ou Redis indisponível):**

```json
{
  "status": "not ready",
  "error": "connect ECONNREFUSED"
}
```

---

### GET `/metrics`

Expõe métricas Prometheus. Em produção, requer header `x-metrics-token` com o valor do `METRICS_TOKEN`.

---

## Webhooks

### POST `/webhooks`

Recebe eventos externos via webhook com assinatura HMAC-SHA256. Usado por serviços de terceiros (ex.: Stripe, GitHub, PagSeguro) para notificar a API sobre eventos.

**Headers:**

| Header                | Obrigatório | Descrição                                                |
| --------------------- | ----------- | -------------------------------------------------------- |
| `Content-Type`        | ✅          | `application/json`                                       |
| `x-webhook-signature` | ✅          | `sha256=<hmac-hex>` — assinatura HMAC-SHA256 do raw body |

**Body:**

```json
{
  "event": "user.created",
  "data": {
    "id": "a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b",
    "email": "joao@email.com"
  }
}
```

| Campo   | Tipo     | Obrigatório | Descrição                                    |
| ------- | -------- | ----------- | -------------------------------------------- |
| `event` | `string` | ✅          | Identificador do evento (ex: `user.created`) |
| `data`  | `object` | ✅          | Payload do evento                            |

**Como gerar a assinatura:**

A assinatura é gerada com HMAC-SHA256 sobre o corpo **bruto** (raw body) da requisição usando o `WEBHOOK_SECRET` configurado no servidor:

```js
const crypto = require("crypto");
const signature = crypto
  .createHmac("sha256", WEBHOOK_SECRET)
  .update(rawBody) // Buffer ou string do body JSON
  .digest("hex");
// Header: `x-webhook-signature: sha256=${signature}`
```

**Respostas:**

| Status | Descrição                                 |
| ------ | ----------------------------------------- |
| `200`  | Evento recebido e processado              |
| `400`  | Payload inválido (campo faltando ou tipo) |
| `401`  | Assinatura HMAC inválida ou ausente       |

**Resposta 200:**

```json
{
  "success": true,
  "data": { "received": true },
  "message": "OK"
}
```

**Resposta 401 (assinatura inválida):**

```json
{
  "success": false,
  "error": "Assinatura de webhook inválida",
  "statusCode": 401
}
```

**Eventos suportados:**

| Evento         | Descrição                                 |
| -------------- | ----------------------------------------- |
| `user.created` | Novo usuário criado em sistema externo    |
| `user.updated` | Dados de usuário atualizados externamente |
| `user.deleted` | Usuário removido em sistema externo       |

---

## API Keys

> 🔐 Requer X-API-Key + JWT com role **SUPERADMIN**.

API Keys identificam **aplicações** (frontend, app mobile, backend parceiro) perante a API. Apenas o SUPERADMIN pode criar, listar e revogar chaves. A chave criada é distribuída para o app e incluída em **todas** as requisições no header `X-API-Key`.

**Como funciona:**

1. SUPERADMIN faz login e obtém um JWT
2. SUPERADMIN cria uma API Key via `POST /api-keys`
3. A chave raw (`sk-...`) é exibida **uma única vez** — armazene-a com segurança
4. Distribua a chave para a aplicação frontend/mobile: ela deve enviar `X-API-Key: sk-<key>` em **toda** requisição
5. Para revogar, chame `DELETE /api-keys/:id`

---

### POST `/api-keys`

> 🔒 Requer X-API-Key + JWT com role **SUPERADMIN**

Cria uma nova API Key.

**Headers:**

| Header          | Obrigatório | Descrição                                  |
| --------------- | ----------- | ------------------------------------------ |
| `X-API-Key`     | ✅          | API Key existente (do próprio SUPERADMIN)  |
| `Authorization` | ✅          | `Bearer <accessToken>` com role SUPERADMIN |

**Body:**

```json
{
  "name": "App React Production",
  "scopes": ["read:users", "write:users"],
  "expiresAt": "2027-01-01T00:00:00.000Z"
}
```

| Campo       | Tipo     | Obrigatório | Descrição                       |
| ----------- | -------- | ----------- | ------------------------------- |
| `name`      | `string` | ✅          | Nome da key (2–100 chars)       |
| `scopes`    | `array`  | ✅          | `["read:users", "write:users"]` |
| `expiresAt` | `string` | ❌          | Data ISO 8601 de expiração      |

**Respostas:**

| Status | Descrição                                          |
| ------ | -------------------------------------------------- |
| `201`  | Key criada — campo `key` retorna a chave raw       |
| `400`  | Dados inválidos                                    |
| `401`  | X-API-Key ausente/inválida ou JWT ausente/inválido |
| `403`  | Role insuficiente (requer SUPERADMIN)              |

**Resposta 201:**

```json
{
  "success": true,
  "data": {
    "id": "c5d8e3f4-7a6b-4c8d-9e0f-1a2b3c4d5e6f",
    "name": "App React Production",
    "key": "sk-a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6a7b8c9d0e1f2a3b4c5d6a7b8c9d0e1f2",
    "prefix": "sk-a1b2c3d",
    "scopes": ["read:users", "write:users"],
    "expiresAt": "2027-01-01T00:00:00.000Z",
    "revoked": false,
    "createdAt": "2026-03-11T12:00:00.000Z"
  },
  "message": "API Key criada com sucesso. Guarde a chave agora — ela não será exibida novamente."
}
```

> ⚠️ O campo `key` (ão raw) só aparece nesta resposta. Armazene-o em local seguro.

---

### GET `/api-keys`

> 🔒 Requer X-API-Key + JWT com role **SUPERADMIN**

Lista todas as API Keys. Não exibe o hash nem a chave raw.

**Headers:**

| Header          | Obrigatório | Descrição                                  |
| --------------- | ----------- | ------------------------------------------ |
| `X-API-Key`     | ✅          | API Key da aplicação                       |
| `Authorization` | ✅          | `Bearer <accessToken>` com role SUPERADMIN |

**Resposta 200:**

```json
{
  "success": true,
  "data": [
    {
      "id": "c5d8e3f4-7a6b-4c8d-9e0f-1a2b3c4d5e6f",
      "name": "App React Production",
      "prefix": "sk-a1b2c3d",
      "scopes": ["read:users", "write:users"],
      "lastUsedAt": "2026-03-11T14:30:00.000Z",
      "expiresAt": "2027-01-01T00:00:00.000Z",
      "revoked": false,
      "createdAt": "2026-03-11T12:00:00.000Z"
    }
  ],
  "message": "API Keys listadas com sucesso"
}
```

---

### DELETE `/api-keys/:id`

> 🔒 Requer X-API-Key + JWT com role **SUPERADMIN**

Revoga definitivamente uma API Key. A revogação é imediata — a chave para de funcionar.

**Headers:**

| Header          | Obrigatório | Descrição                                  |
| --------------- | ----------- | ------------------------------------------ |
| `X-API-Key`     | ✅          | API Key da aplicação                       |
| `Authorization` | ✅          | `Bearer <accessToken>` com role SUPERADMIN |

| Status | Descrição                                          |
| ------ | -------------------------------------------------- |
| `204`  | Chave revogada (sem body)                          |
| `401`  | X-API-Key ausente/inválida ou JWT ausente/inválido |
| `403`  | Role insuficiente (requer SUPERADMIN)              |
| `404`  | Key não encontrada                                 |

---

## Roles e Permissões

> Todos os endpoints abaixo (exceto `/health`, `/ready`, `/metrics`, `/swagger.json`) também requerem `X-API-Key` válida.

| Endpoint               | USER                   | ADMIN                         | SUPERADMIN                   |
| ---------------------- | ---------------------- | ----------------------------- | ---------------------------- |
| `POST /auth/register`  | ✅ (apenas X-API-Key)  | ✅ (apenas X-API-Key)         | ✅ (apenas X-API-Key)        |
| `POST /auth/login`     | ✅ (apenas X-API-Key)  | ✅ (apenas X-API-Key)         | ✅ (apenas X-API-Key)        |
| `POST /auth/refresh`   | ✅ (X-API-Key + JWT)   | ✅ (X-API-Key + JWT)          | ✅ (X-API-Key + JWT)         |
| `POST /auth/logout`    | ✅ (X-API-Key + JWT)   | ✅ (X-API-Key + JWT)          | ✅ (X-API-Key + JWT)         |
| `GET /users`           | ❌                     | ✅                            | ✅                           |
| `GET /users/:id`       | ✅ (qualquer)          | ✅ (qualquer)                 | ✅ (qualquer)                |
| `PUT /users/:id`       | ✅ (próprio, sem role) | ✅ (qualquer, role até ADMIN) | ✅ (qualquer, qualquer role) |
| `DELETE /users/:id`    | ✅ (próprio)           | ✅ (qualquer)                 | ✅ (qualquer)                |
| `POST /webhooks`       | N/A (HMAC)             | N/A (HMAC)                    | N/A (HMAC)                   |
| `POST /api-keys`       | ❌                     | ❌                            | ✅ (X-API-Key + JWT)         |
| `GET /api-keys`        | ❌                     | ❌                            | ✅ (X-API-Key + JWT)         |
| `DELETE /api-keys/:id` | ❌                     | ❌                            | ✅ (X-API-Key + JWT)         |
