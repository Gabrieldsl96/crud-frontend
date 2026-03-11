# 📋 Exemplos de Request e Response — API de Usuários

> **Base URL:** `http://localhost:3000` > **Autenticação:** `Authorization: Bearer <accessToken>`
> Todos os bodies devem incluir `Content-Type: application/json`

---

## Sumário

- [Autenticação](#autenticação)
- [Usuários](#usuários)
- [Webhooks](#webhooks)

---

## Autenticação

### Registrar usuário USER — `POST /auth/register`

**curl:**

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@email.com",
    "password": "Senha@Forte123",
    "role": "USER"
  }'
```

**JavaScript (Axios):**

```js
const res = await axios.post("/auth/register", {
  name: "João Silva",
  email: "joao@email.com",
  password: "Senha@Forte123",
  role: "USER",
});
// res.data.data => { id, name, email, role, createdAt, updatedAt }
```

**JSON do Request:**

```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "Senha@Forte123",
  "role": "USER"
}
```

**Resposta 201 Created:**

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

**Resposta 400 Bad Request:**

```json
{
  "success": false,
  "error": "Dados inválidos",
  "details": [
    {
      "field": "password",
      "message": "Senha deve conter: maiúscula, minúscula, número e caractere especial (@$!%*?&_-#)"
    }
  ]
}
```

**Resposta 409 Conflict:**

```json
{
  "success": false,
  "error": "E-mail já cadastrado"
}
```

---

### Registrar usuário ADMIN — `POST /auth/register`

**JSON do Request:**

```json
{
  "name": "Admin Principal",
  "email": "admin@empresa.com",
  "password": "Admin@Forte456",
  "role": "ADMIN"
}
```

**Resposta 201 Created:**

```json
{
  "success": true,
  "data": {
    "id": "b4c9f3d2-6e5a-4f7g-8b2c-3d4e5f6a7b8c",
    "name": "Admin Principal",
    "email": "admin@empresa.com",
    "role": "ADMIN",
    "createdAt": "2026-03-10T14:00:00.000Z",
    "updatedAt": "2026-03-10T14:00:00.000Z"
  },
  "message": "Usuário criado com sucesso"
}
```

---

### Login — `POST /auth/login`

**curl:**

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "email": "joao@email.com", "password": "Senha@Forte123" }'
```

**JavaScript (Axios):**

```js
const res = await axios.post("/auth/login", {
  email: "joao@email.com",
  password: "Senha@Forte123",
});
const { accessToken, refreshToken, expiresIn, user } = res.data.data;
// Armazenar accessToken em memória e refreshToken em httpOnly cookie
```

**JSON do Request:**

```json
{
  "email": "joao@email.com",
  "password": "Senha@Forte123"
}
```

**Resposta 200 OK:**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhM2Y4ZTJiMSIsInJvbGUiOiJVU0VSIiwiaWF0IjoxNzA5MzAwODAwLCJleHAiOjE3MDkzMDE3MDB9.assinatura",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhM2Y4ZTJiMSIsImlhdCI6MTcwOTMwMDgwMCwiZXhwIjoxNzA5OTA1NjAwfQ.assinatura",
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

**Resposta 401 Unauthorized:**

```json
{
  "success": false,
  "error": "Credenciais inválidas"
}
```

**Resposta 429 Too Many Requests:**

```json
{
  "success": false,
  "error": "Muitas tentativas. Tente novamente em 1 minuto."
}
```

---

### Refresh Token — `POST /auth/refresh`

**curl:**

```bash
curl -X POST http://localhost:3000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{ "refreshToken": "eyJhbGciOi..." }'
```

**JavaScript (Axios):**

```js
const res = await axios.post("/auth/refresh", {
  refreshToken: storedRefreshToken,
});
const { accessToken, refreshToken } = res.data.data;
// Substituir os tokens armazenados pelos novos
```

**Resposta 200 OK:**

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

### Logout — `POST /auth/logout`

**curl:**

```bash
curl -X POST http://localhost:3000/auth/logout \
  -H "Authorization: Bearer eyJhbGciOi..."
```

**JavaScript (Axios):**

```js
await axios.post(
  "/auth/logout",
  {},
  {
    headers: { Authorization: `Bearer ${accessToken}` },
  }
);
// Limpar tokens do armazenamento local
```

**Resposta 200 OK:**

```json
{
  "success": true,
  "data": null,
  "message": "Logout realizado com sucesso"
}
```

---

## Usuários

### Listar usuários (ADMIN) — `GET /users`

**curl:**

```bash
curl -X GET "http://localhost:3000/users?page=1&limit=20" \
  -H "Authorization: Bearer <adminAccessToken>"
```

**JavaScript (Axios):**

```js
const res = await axios.get("/users", {
  params: { page: 1, limit: 20 },
  headers: { Authorization: `Bearer ${adminToken}` },
});
const { users, total, page, limit, totalPages } = res.data.data;
```

**Resposta 200 OK:**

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
      },
      {
        "id": "b4c9f3d2-6e5a-4f7a-8b2c-3d4e5f6a7b8c",
        "name": "Admin Principal",
        "email": "admin@empresa.com",
        "role": "ADMIN",
        "createdAt": "2026-03-10T13:00:00.000Z",
        "updatedAt": "2026-03-10T13:00:00.000Z"
      }
    ],
    "total": 2,
    "page": 1,
    "limit": 20,
    "totalPages": 1
  },
  "message": "Usuários listados com sucesso"
}
```

**Resposta 403 Forbidden (acesso por USER comum):**

```json
{
  "success": false,
  "error": "Acesso negado — permissão insuficiente"
}
```

---

### Buscar usuário por ID — `GET /users/:id`

**curl:**

```bash
curl -X GET http://localhost:3000/users/a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b \
  -H "Authorization: Bearer <accessToken>"
```

**JavaScript (Axios):**

```js
const res = await axios.get(`/users/${userId}`, {
  headers: { Authorization: `Bearer ${accessToken}` },
});
const user = res.data.data;
```

**Resposta 200 OK:**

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

---

## Webhooks

### Receber evento via webhook — `POST /webhooks`

O endpoint valida a assinatura HMAC-SHA256 antes de processar o evento.

**Como gerar a assinatura (Node.js):**

```js
import crypto from "crypto";

const WEBHOOK_SECRET = "seu-webhook-secret-aqui";
const body = JSON.stringify({
  event: "user.created",
  data: { id: "uuid-1", email: "joao@email.com" },
});

const signature = crypto.createHmac("sha256", WEBHOOK_SECRET).update(body).digest("hex");

// Header a enviar: `x-webhook-signature: sha256=${signature}`
```

**curl:**

```bash
# Gerar assinatura (bash)
WEBHOOK_SECRET="seu-webhook-secret-aqui"
BODY='{"event":"user.created","data":{"id":"uuid-1","email":"joao@email.com"}}'
SIGNATURE=$(echo -n "$BODY" | openssl dgst -sha256 -hmac "$WEBHOOK_SECRET" | awk '{print $2}')

curl -X POST http://localhost:3000/webhooks \
  -H "Content-Type: application/json" \
  -H "x-webhook-signature: sha256=$SIGNATURE" \
  -d "$BODY"
```

**JavaScript (Axios — chamada de serviço externo):**

```js
import axios from "axios";
import crypto from "crypto";

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

async function dispararWebhook(event, data) {
  const body = JSON.stringify({ event, data });
  const signature = crypto.createHmac("sha256", WEBHOOK_SECRET).update(body).digest("hex");

  const res = await axios.post("http://localhost:3000/webhooks", body, {
    headers: {
      "Content-Type": "application/json",
      "x-webhook-signature": `sha256=${signature}`,
    },
  });

  return res.data; // { success: true, data: { received: true } }
}

// Uso:
await dispararWebhook("user.created", { id: "uuid-1", email: "joao@email.com" });
await dispararWebhook("user.updated", { id: "uuid-1", name: "Novo Nome" });
await dispararWebhook("user.deleted", { id: "uuid-1" });
```

**JSON do Request:**

```json
{
  "event": "user.created",
  "data": {
    "id": "a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b",
    "email": "joao@email.com",
    "name": "João Silva"
  }
}
```

**JSON da Resposta 200:**

```json
{
  "success": true,
  "data": { "received": true },
  "message": "OK"
}
```

**JSON da Resposta 401 (assinatura inválida ou ausente):**

```json
{
  "success": false,
  "error": "Assinatura de webhook inválida",
  "statusCode": 401
}
```

**JSON da Resposta 400 (payload inválido):**

```json
{
  "success": false,
  "error": "Validation error",
  "details": [{ "field": "event", "message": "Required" }],
  "statusCode": 400
}
```

---

### Atualizar usuário — `PUT /users/:id`

**curl (usuário atualizando o próprio nome):**

```bash
curl -X PUT http://localhost:3000/users/a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b \
  -H "Authorization: Bearer <userAccessToken>" \
  -H "Content-Type: application/json" \
  -d '{ "name": "João Atualizado" }'
```

**curl (ADMIN promovendo USER para ADMIN):**

```bash
curl -X PUT http://localhost:3000/users/a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b \
  -H "Authorization: Bearer <adminAccessToken>" \
  -H "Content-Type: application/json" \
  -d '{ "role": "ADMIN" }'
```

**JavaScript (Axios):**

```js
const res = await axios.put(
  `/users/${userId}`,
  { name: "João Atualizado" },
  {
    headers: { Authorization: `Bearer ${accessToken}` },
  }
);
const updatedUser = res.data.data;
```

**JSON do Request:**

```json
{
  "name": "João Atualizado"
}
```

**Resposta 200 OK:**

```json
{
  "success": true,
  "data": {
    "id": "a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b",
    "name": "João Atualizado",
    "email": "joao@email.com",
    "role": "USER",
    "createdAt": "2026-03-10T14:00:00.000Z",
    "updatedAt": "2026-03-10T15:30:00.000Z"
  },
  "message": "Usuário atualizado com sucesso"
}
```

**Resposta 403 (USER tentando alterar role):**

```json
{
  "success": false,
  "error": "Apenas administradores podem alterar a role de um usuário"
}
```

---

### Deletar usuário — `DELETE /users/:id`

**curl (usuário deletando própria conta):**

```bash
curl -X DELETE http://localhost:3000/users/a3f8e2b1-5c4d-4e6f-9a1b-2c3d4e5f6a7b \
  -H "Authorization: Bearer <accessToken>"
```

**JavaScript (Axios):**

```js
await axios.delete(`/users/${userId}`, {
  headers: { Authorization: `Bearer ${accessToken}` },
});
// Resposta 204 — sem body
```

**Resposta 204 No Content:** (sem body)

**Resposta 403 Forbidden:**

```json
{
  "success": false,
  "error": "Você só pode deletar sua própria conta"
}
```
