# Guia de Início Rápido

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- ✅ **Node.js 18+** - [Download](https://nodejs.org/)
- ✅ **MongoDB** - [Download](https://www.mongodb.com/try/download/community)
- ✅ **Evolution API** (opcional para testes) - [GitHub](https://github.com/EvolutionAPI/evolution-api)

## Passo 1: Verificar instalações

```bash
# Verificar Node.js
node --version  # deve mostrar v18.x ou superior

# Verificar npm
npm --version

# Verificar MongoDB
mongod --version
```

## Passo 2: Instalar dependências

Execute o script de setup:

```bash
cd /home/user/assets
./setup.sh
```

Ou manualmente:

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

## Passo 3: Configurar variáveis de ambiente

### Backend (.env)

Edite o arquivo `backend/.env`:

```bash
cd backend
cp .env.example .env
nano .env  # ou use seu editor preferido
```

**Configuração mínima para desenvolvimento local:**

```env
PORT=5000
NODE_ENV=development

# MongoDB local
MONGODB_URI=mongodb://localhost:27017/whatsapp_manager

# JWT (gere um secret seguro em produção)
JWT_SECRET=meu_secret_super_seguro_123
JWT_EXPIRE=7d

# Evolution API (configure se tiver uma instância rodando)
EVOLUTION_API_URL=http://localhost:8080
EVOLUTION_API_KEY=sua_api_key_aqui

# Credenciais do admin inicial
ADMIN_EMAIL=admin@xpiria.ai
ADMIN_PASSWORD=admin123
```

### Frontend (.env)

Edite o arquivo `frontend/.env`:

```bash
cd frontend
cp .env.example .env
nano .env
```

```env
VITE_API_URL=http://localhost:5000/api
```

## Passo 4: Iniciar MongoDB

**Linux/Mac:**
```bash
# Opção 1: Serviço
sudo systemctl start mongod

# Opção 2: Direto
mongod
```

**Windows:**
```bash
# O MongoDB geralmente inicia automaticamente como serviço
# Ou execute:
"C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe"
```

**Verificar se está rodando:**
```bash
mongosh  # ou mongo
# Se conectar, está funcionando!
```

## Passo 5: Criar usuário administrador

```bash
cd backend
node src/utils/seedAdmin.js
```

Você verá:
```
✅ Conectado ao MongoDB
✅ Usuário admin criado com sucesso
📧 Email: admin@xpiria.ai
🔑 Senha: admin123
```

## Passo 6: Iniciar a aplicação

### Opção 1: Script automático (recomendado)

```bash
cd /home/user/assets
./start.sh
```

### Opção 2: Manual (dois terminais)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

Você verá:
```
🚀 Servidor rodando na porta 5000
📡 Ambiente: development
🌐 API disponível em: http://localhost:5000
✅ MongoDB conectado: localhost
✅ Serviço de agendamento iniciado
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Você verá:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

## Passo 7: Acessar a aplicação

Abra seu navegador e acesse:

👉 **http://localhost:3000**

### Fazer Login

Use as credenciais padrão:
- **Email:** `admin@xpiria.ai`
- **Senha:** `admin123`

## Testando o Sistema

### 1. Criar um Cliente

1. No dashboard admin, clique em **"Clientes"**
2. Clique em **"Novo Cliente"**
3. Preencha os dados:
   - Nome: Teste Empresa
   - Email: teste@empresa.com
   - Telefone: 5511999999999
   - Plano: Basic
4. Clique em **"Criar"**

### 2. Criar um Grupo

1. Clique em **"Grupos"**
2. Clique em **"Criar Grupo"**
3. Preencha:
   - Cliente: Selecione o cliente criado
   - Nome: Grupo Teste
   - Descrição: Grupo para testes
   - Participantes: 5511999999999, 5511888888888
4. Clique em **"Criar Grupo"**

### 3. Enviar uma Mensagem

1. Clique em **"Mensagens"**
2. Clique em **"Nova Mensagem"**
3. Preencha:
   - Cliente: Selecione o cliente
   - Grupo: Selecione o grupo
   - Mensagem: Olá! Esta é uma mensagem teste.
4. Escolha:
   - **"Enviar Agora"** - envia imediatamente
   - Ou defina uma data/hora e clique em **"Agendar"**

## Problemas Comuns

### ❌ MongoDB não conecta

```bash
# Verificar se o MongoDB está rodando
sudo systemctl status mongod

# Iniciar MongoDB
sudo systemctl start mongod

# Ou se instalou manualmente
mongod --dbpath /caminho/para/data
```

### ❌ Porta já em uso

Se a porta 5000 ou 3000 estiver em uso:

**Backend:**
Edite `backend/.env`:
```env
PORT=5001
```

**Frontend:**
Edite `frontend/vite.config.js`:
```js
server: {
  port: 3001,
  // ...
}
```

### ❌ Erro "Cannot find module"

```bash
# Reinstalar dependências
cd backend
rm -rf node_modules package-lock.json
npm install

cd ../frontend
rm -rf node_modules package-lock.json
npm install
```

### ❌ Evolution API não conecta

A Evolution API é **opcional** para testes básicos. O sistema funcionará normalmente para gerenciamento de dados, mas **não poderá enviar mensagens reais** sem ela.

Para testar sem Evolution API:
- Você pode criar clientes, grupos e mensagens
- As mensagens ficarão com status "failed" ao tentar enviar
- Para produção, configure uma instância da Evolution API

## Próximos Passos

✅ Sistema rodando localmente
✅ Explorar todas as funcionalidades
✅ Ler a [Documentação da API](API_DOCUMENTATION.md)
✅ Verificar o [Guia de Deploy](DEPLOYMENT.md) para publicar

## URLs Úteis

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:5000
- **API Docs:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/health

## Comandos Úteis

```bash
# Parar os serviços (se usou ./start.sh)
Ctrl + C

# Ver logs do MongoDB
sudo journalctl -u mongod -f

# Limpar banco de dados
mongosh
> use whatsapp_manager
> db.dropDatabase()
> exit

# Recriar admin
cd backend
node src/utils/seedAdmin.js
```

## Precisa de Ajuda?

- 📖 Leia o [README.md](README.md) completo
- 🔍 Consulte a [API Documentation](API_DOCUMENTATION.md)
- 🚀 Veja o [Deployment Guide](DEPLOYMENT.md)

---

**Desenvolvido com ❤️ por XpiriaAI**
