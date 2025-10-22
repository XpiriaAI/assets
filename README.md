# WhatsApp Group Manager

Sistema completo de gestão e controle de grupos WhatsApp para comunidades, com integração à Evolution API.

## Funcionalidades

### Painel Administrativo
- Sistema completo de autenticação (Login/Logout)
- Dashboard com estatísticas em tempo real
- Gerenciamento completo de clientes (CRUD)
- Criação e gestão de grupos WhatsApp
- Criação e gestão de comunidades
- Sistema de assinaturas com planos (Basic, Premium, Enterprise)
- Envio e agendamento de mensagens
- Mensagens recorrentes (diárias, semanais, mensais)

### Dashboard do Cliente
- Visualização de grupos e comunidades
- Estatísticas de uso
- Informações da assinatura
- Controle de limites (grupos, comunidades)

## Tecnologias Utilizadas

### Backend
- Node.js
- Express
- MongoDB com Mongoose
- JWT para autenticação
- Bcrypt para hash de senhas
- Axios para integração com Evolution API
- Node-cron para agendamento de mensagens

### Frontend
- React 18
- Vite
- React Router DOM v6
- Axios
- React Toastify (notificações)
- React Icons

## Estrutura do Projeto

```
/
├── backend/
│   ├── src/
│   │   ├── config/          # Configurações (database)
│   │   ├── controllers/     # Controladores
│   │   ├── middleware/      # Middlewares (auth, errorHandler)
│   │   ├── models/          # Modelos MongoDB
│   │   ├── routes/          # Rotas da API
│   │   ├── services/        # Serviços (Evolution API, Scheduler)
│   │   ├── utils/           # Utilitários
│   │   └── server.js        # Arquivo principal
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/              # Arquivos estáticos
    ├── src/
    │   ├── components/      # Componentes React
    │   ├── contexts/        # Context API (Auth)
    │   ├── pages/           # Páginas da aplicação
    │   ├── services/        # Serviços (API)
    │   ├── styles/          # Estilos CSS
    │   ├── App.jsx          # Componente principal
    │   └── main.jsx         # Entry point
    ├── .env.example
    └── package.json
```

## Instalação e Configuração

### Pré-requisitos
- Node.js 18+ instalado
- MongoDB instalado e rodando
- Evolution API configurada

### 1. Clone o repositório
```bash
git clone <repository-url>
cd assets
```

### 2. Configurar Backend

```bash
cd backend
npm install
```

Crie um arquivo `.env` baseado no `.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/whatsapp_manager
JWT_SECRET=seu_secret_jwt_aqui
JWT_EXPIRE=7d
EVOLUTION_API_URL=http://localhost:8080
EVOLUTION_API_KEY=sua_api_key_aqui
ADMIN_EMAIL=admin@xpiria.ai
ADMIN_PASSWORD=admin123
```

### 3. Criar usuário administrador inicial

```bash
node src/utils/seedAdmin.js
```

### 4. Iniciar o backend

```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

O backend estará rodando em `http://localhost:5000`

### 5. Configurar Frontend

```bash
cd ../frontend
npm install
```

Crie um arquivo `.env` baseado no `.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 6. Iniciar o frontend

```bash
npm run dev
```

O frontend estará disponível em `http://localhost:3000`

## Uso

### Login Inicial
Após configurar, acesse `http://localhost:3000/login` e faça login com as credenciais padrão:

- **Email**: admin@xpiria.ai
- **Senha**: admin123

### Fluxo de Trabalho

1. **Criar Cliente**
   - Acesse "Clientes" no menu
   - Clique em "Novo Cliente"
   - Preencha os dados e escolha o plano

2. **Criar Grupos**
   - Acesse "Grupos" no menu
   - Clique em "Criar Grupo"
   - Selecione o cliente e adicione participantes

3. **Enviar/Agendar Mensagens**
   - Acesse "Mensagens" no menu
   - Clique em "Nova Mensagem"
   - Escolha o grupo e configure a mensagem
   - Envie agora ou agende para depois

## API Endpoints

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Obter usuário atual
- `PUT /api/auth/updatepassword` - Atualizar senha

### Clientes
- `GET /api/clients` - Listar todos os clientes
- `GET /api/clients/:id` - Obter cliente específico
- `POST /api/clients` - Criar novo cliente
- `PUT /api/clients/:id` - Atualizar cliente
- `DELETE /api/clients/:id` - Deletar cliente
- `GET /api/clients/:id/dashboard` - Dashboard do cliente

### Grupos
- `GET /api/groups` - Listar grupos
- `GET /api/groups/:id` - Obter grupo específico
- `POST /api/groups` - Criar novo grupo
- `PUT /api/groups/:id` - Atualizar grupo
- `DELETE /api/groups/:id` - Deletar grupo
- `POST /api/groups/:id/members` - Adicionar membros
- `DELETE /api/groups/:id/members` - Remover membros

### Mensagens
- `GET /api/messages` - Listar mensagens
- `GET /api/messages/:id` - Obter mensagem específica
- `POST /api/messages` - Criar mensagem agendada
- `PUT /api/messages/:id` - Atualizar mensagem
- `DELETE /api/messages/:id` - Cancelar mensagem
- `POST /api/messages/send-now` - Enviar mensagem imediatamente
- `GET /api/messages/stats` - Estatísticas de mensagens

## Integração com Evolution API

O sistema integra com a Evolution API para gerenciar grupos e enviar mensagens no WhatsApp.

### Configuração da Evolution API
1. Instale e configure a Evolution API
2. Obtenha a API Key
3. Configure no arquivo `.env` do backend

### Funcionalidades Suportadas
- Criar grupos
- Adicionar/remover participantes
- Enviar mensagens de texto
- Enviar mensagens com mídia
- Obter informações do grupo
- Atualizar configurações do grupo

## Sistema de Agendamento

O sistema possui um agendador automático que:
- Verifica mensagens agendadas a cada minuto
- Envia mensagens automaticamente no horário configurado
- Suporta mensagens recorrentes (diárias, semanais, mensais)
- Registra status de envio (enviado, falha)

## Planos de Assinatura

### Basic
- 5 grupos
- 2 comunidades
- Mensagens ilimitadas

### Premium
- 20 grupos
- 10 comunidades
- Mensagens ilimitadas
- Suporte prioritário

### Enterprise
- Grupos ilimitados
- Comunidades ilimitadas
- Mensagens ilimitadas
- Suporte dedicado

## Segurança

- Autenticação JWT
- Senhas criptografadas com bcrypt
- Rotas protegidas por role (admin/client)
- Validação de dados
- Proteção contra CORS

## Build para Produção

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
```

Os arquivos de produção estarão na pasta `frontend/dist`

## Troubleshooting

### Erro de conexão com MongoDB
Certifique-se de que o MongoDB está rodando:
```bash
mongod
```

### Erro na Evolution API
Verifique se:
- A Evolution API está rodando
- A URL está correta no `.env`
- A API Key está válida

### Porta já em uso
Altere a porta no arquivo `.env`:
```env
PORT=5001
```

## Suporte

Para dúvidas ou problemas, entre em contato:
- Email: support@xpiria.ai
- GitHub Issues: [Criar issue](https://github.com/XpiriaAI/whatsapp-manager/issues)

## Licença

MIT License - XpiriaAI

---

Desenvolvido com ❤️ por XpiriaAI
