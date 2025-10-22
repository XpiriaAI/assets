# API Documentation

## Autenticação

Todas as rotas protegidas requerem um token JWT no header:
```
Authorization: Bearer <token>
```

## Base URL
```
http://localhost:5000/api
```

---

## Autenticação

### Registrar Usuário
```http
POST /auth/register
```

**Body:**
```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "senha123",
  "role": "client",
  "phone": "5511999999999",
  "clientId": "client_id_aqui"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "name": "João Silva",
    "email": "joao@example.com",
    "role": "client"
  }
}
```

### Login
```http
POST /auth/login
```

**Body:**
```json
{
  "email": "admin@xpiria.ai",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "name": "Administrador",
    "email": "admin@xpiria.ai",
    "role": "admin"
  }
}
```

### Obter Usuário Atual
```http
GET /auth/me
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "name": "João Silva",
    "email": "joao@example.com",
    "role": "client",
    "active": true
  }
}
```

---

## Clientes

### Listar Clientes
```http
GET /clients
Headers: Authorization: Bearer <token>
Role: admin
```

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "client_id",
      "name": "Empresa ABC",
      "email": "contato@empresaabc.com",
      "phone": "5511999999999",
      "company": "ABC Ltda",
      "status": "active",
      "subscriptionPlan": "premium",
      "maxGroups": 20,
      "maxCommunities": 10
    }
  ]
}
```

### Criar Cliente
```http
POST /clients
Headers: Authorization: Bearer <token>
Role: admin
```

**Body:**
```json
{
  "name": "Empresa XYZ",
  "email": "contato@xyz.com",
  "phone": "5511888888888",
  "company": "XYZ Ltda",
  "subscriptionPlan": "basic",
  "maxGroups": 5,
  "maxCommunities": 2
}
```

### Atualizar Cliente
```http
PUT /clients/:id
Headers: Authorization: Bearer <token>
Role: admin
```

**Body:**
```json
{
  "status": "active",
  "subscriptionPlan": "premium",
  "maxGroups": 20
}
```

### Dashboard do Cliente
```http
GET /clients/:id/dashboard
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "client": { /* dados do cliente */ },
    "stats": {
      "totalGroups": 5,
      "activeGroups": 4,
      "totalCommunities": 2,
      "activeCommunities": 2,
      "totalMembers": 150
    },
    "groups": [ /* array de grupos */ ],
    "communities": [ /* array de comunidades */ ]
  }
}
```

---

## Grupos

### Listar Grupos
```http
GET /groups
Headers: Authorization: Bearer <token>
Query params: ?clientId=<client_id>
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "group_id",
      "name": "Grupo VIP",
      "description": "Grupo de clientes VIP",
      "clientId": "client_id",
      "evolutionGroupId": "evolution_group_id",
      "status": "active",
      "memberCount": 45,
      "members": []
    }
  ]
}
```

### Criar Grupo
```http
POST /groups
Headers: Authorization: Bearer <token>
Role: admin
```

**Body:**
```json
{
  "name": "Novo Grupo",
  "description": "Descrição do grupo",
  "clientId": "client_id",
  "participants": ["5511999999999", "5511888888888"]
}
```

### Adicionar Membros
```http
POST /groups/:id/members
Headers: Authorization: Bearer <token>
```

**Body:**
```json
{
  "participants": ["5511777777777", "5511666666666"]
}
```

### Remover Membros
```http
DELETE /groups/:id/members
Headers: Authorization: Bearer <token>
```

**Body:**
```json
{
  "participants": ["5511777777777"]
}
```

---

## Mensagens

### Listar Mensagens
```http
GET /messages
Headers: Authorization: Bearer <token>
Query params:
  ?clientId=<client_id>
  &groupId=<group_id>
  &status=<scheduled|sent|failed>
```

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "message_id",
      "clientId": "client_id",
      "groupId": "group_id",
      "content": "Olá, esta é uma mensagem automática",
      "messageType": "text",
      "scheduledDate": "2024-01-15T10:00:00Z",
      "status": "scheduled",
      "recurrence": {
        "enabled": true,
        "frequency": "daily"
      }
    }
  ]
}
```

### Criar Mensagem Agendada
```http
POST /messages
Headers: Authorization: Bearer <token>
```

**Body:**
```json
{
  "clientId": "client_id",
  "groupId": "group_id",
  "content": "Mensagem agendada",
  "messageType": "text",
  "scheduledDate": "2024-01-15T10:00:00Z",
  "recurrence": {
    "enabled": true,
    "frequency": "daily",
    "daysOfWeek": [1, 3, 5],
    "endDate": "2024-12-31T23:59:59Z"
  }
}
```

### Enviar Mensagem Imediata
```http
POST /messages/send-now
Headers: Authorization: Bearer <token>
```

**Body:**
```json
{
  "clientId": "client_id",
  "groupId": "group_id",
  "content": "Mensagem imediata",
  "messageType": "text"
}
```

### Cancelar Mensagem
```http
DELETE /messages/:id
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "message_id",
    "status": "cancelled"
  }
}
```

### Estatísticas de Mensagens
```http
GET /messages/stats
Headers: Authorization: Bearer <token>
Query params: ?clientId=<client_id>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 100,
    "scheduled": 25,
    "sent": 70,
    "failed": 5
  }
}
```

---

## Códigos de Status

- `200` - Sucesso
- `201` - Criado com sucesso
- `400` - Requisição inválida
- `401` - Não autenticado
- `403` - Sem permissão
- `404` - Não encontrado
- `500` - Erro no servidor

## Exemplos de Erro

```json
{
  "success": false,
  "message": "Email já cadastrado"
}
```

```json
{
  "success": false,
  "error": "Token inválido ou expirado"
}
```
