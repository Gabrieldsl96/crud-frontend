# 📚 Documentação da API — API de Usuários

> **Base URL:** `http://localhost:3000` > **Autenticação:** Bearer Token (JWT) no header `Authorization: Bearer <accessToken>` > **Documentação interativa:** `http://localhost:3000/api-docs` (apenas desenvolvimento)
> **Schema OpenAPI:** `http://localhost:3000/swagger.json`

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
- [Roles e Permissões](#roles-e-permissões)

---

## Autenticação

### POST `/auth/register`

Registra um novo usuário. A role pode ser `USER` (padrão) ou `ADMIN`.

**Headers:** `Content-Type: application/json`

**Body:**

```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "Senha@Forte123",
  "role": "USER"
}
```

| Campo      | Tipo     | Obrigatório | Descrição                                                                                    |
| ---------- | -------- | ----------- | -------------------------------------------------------------------------------------------- |
| `name`     | `string` | ✅          | Mínimo 2, máximo 100 caracteres                                                              |
| `email`    | `string` | ✅          | E-mail válido                                                                                |
| `password` | `string` | ✅          | Mínimo 8 chars, deve conter maiúscula, minúscula, número e caractere especial (`@$!%*?&_-#`) |
| `role`     | `string` | ❌          | `USER` ou `ADMIN` — padrão: `USER`                                                           |

**Respostas:**

| Status | Descrição                               |
| ------ | --------------------------------------- |
| `201`  | Usuário criado com sucesso              |
| `400`  | Dados inválidos (validação Zod)         |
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

Autentica o usuário e retorna access token (15min) e refresh token (7d).

**Headers:** `Content-Type: application/json`

**Body:**

```json
{
  "email": "joao@email.com",
  "password": "Senha@Forte123"
}
```

**Respostas:**

| Status | Descrição                               |
| ------ | --------------------------------------- |
| `200`  | Login realizado com sucesso             |
| `400`  | Dados inválidos                         |
| `401`  | Credenciais inválidas                   |
| `429`  | Rate limit atingido (10 req/min por IP) |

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

**Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Respostas:**

| Status | Descrição                            |
| ------ | ------------------------------------ |
| `200`  | Tokens renovados com sucesso         |
| `400`  | RefreshToken ausente                 |
| `401`  | Token inválido, expirado ou revogado |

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

> 🔒 Requer autenticação

Encerra a sessão do usuário revogando o refresh token armazenado.

**Headers:** `Authorization: Bearer <accessToken>`

**Respostas:**

| Status | Descrição                    |
| ------ | ---------------------------- |
| `200`  | Logout realizado com sucesso |
| `401`  | Token ausente ou inválido    |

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

> 🔒 Requer autenticação | 🛡️ Somente ADMIN

Lista todos os usuários com paginação.

**Headers:** `Authorization: Bearer <accessToken>`

**Query Params:**

| Param   | Tipo     | Padrão | Descrição                           |
| ------- | -------- | ------ | ----------------------------------- |
| `page`  | `number` | `1`    | Página atual (mín: 1)               |
| `limit` | `number` | `20`   | Itens por página (mín: 1, máx: 100) |

**Respostas:**

| Status | Descrição                         |
| ------ | --------------------------------- |
| `200`  | Lista retornada com sucesso       |
| `401`  | Token ausente ou inválido         |
| `403`  | Acesso negado — requer role ADMIN |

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

> 🔒 Requer autenticação

Busca um usuário específico pelo ID. Qualquer usuário autenticado pode acessar qualquer perfil.

**Headers:** `Authorization: Bearer <accessToken>`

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

> 🔒 Requer autenticação

Atualiza dados de um usuário. Ao menos um campo deve ser informado.

**Regras de autorização:**

- **USER:** só pode editar a própria conta; não pode alterar `role`
- **ADMIN:** pode editar qualquer usuário e alterar `role`

**Headers:** `Authorization: Bearer <accessToken>`, `Content-Type: application/json`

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

| Campo      | Tipo     | Obrigatório | Restrição                 |
| ---------- | -------- | ----------- | ------------------------- |
| `name`     | `string` | ❌          | Mín: 2, máx: 100          |
| `email`    | `string` | ❌          | E-mail válido e único     |
| `password` | `string` | ❌          | Mesmas regras do registro |
| `role`     | `string` | ❌          | Apenas ADMIN pode alterar |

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

> 🔒 Requer autenticação

Remove um usuário do sistema.

**Regras de autorização:**

- **USER:** só pode deletar a própria conta
- **ADMIN:** pode deletar qualquer usuário

**Headers:** `Authorization: Bearer <accessToken>`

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

## Roles e Permissões

| Endpoint              | USER                   | ADMIN                   |
| --------------------- | ---------------------- | ----------------------- |
| `POST /auth/register` | ✅                     | ✅                      |
| `POST /auth/login`    | ✅                     | ✅                      |
| `POST /auth/refresh`  | ✅                     | ✅                      |
| `POST /auth/logout`   | ✅                     | ✅                      |
| `GET /users`          | ❌                     | ✅                      |
| `GET /users/:id`      | ✅ (qualquer)          | ✅ (qualquer)           |
| `PUT /users/:id`      | ✅ (próprio, sem role) | ✅ (qualquer, com role) |
| `DELETE /users/:id`   | ✅ (próprio)           | ✅ (qualquer)           |
| `POST /webhooks`      | N/A (token externo)    | N/A (token externo)     |
