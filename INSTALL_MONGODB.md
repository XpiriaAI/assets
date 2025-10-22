# Instalação do MongoDB

## Opção 1: MongoDB Local (Recomendado para Produção)

### Linux (Ubuntu/Debian)

```bash
# Importar a chave pública do MongoDB
curl -fsSL https://pgp.mongodb.com/server-6.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-6.0.gpg \
   --dearmor

# Adicionar repositório
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-6.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | \
   sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Atualizar e instalar
sudo apt-get update
sudo apt-get install -y mongodb-org

# Iniciar MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verificar status
sudo systemctl status mongod
```

### macOS

```bash
# Usando Homebrew
brew tap mongodb/brew
brew install mongodb-community@6.0

# Iniciar MongoDB
brew services start mongodb-community@6.0

# Verificar
mongosh
```

### Windows

1. Baixe o instalador: https://www.mongodb.com/try/download/community
2. Execute o instalador (MongoDB Compass é opcional)
3. MongoDB iniciará automaticamente como serviço
4. Verifique abrindo o MongoDB Compass ou execute `mongosh` no CMD

---

## Opção 2: MongoDB em Nuvem (Gratuito)

Use o **MongoDB Atlas** - sem instalação local necessária!

### Passos:

1. **Criar conta gratuita:**
   - Acesse: https://www.mongodb.com/cloud/atlas
   - Clique em "Try Free"
   - Crie sua conta

2. **Criar um Cluster (Gratuito):**
   - Escolha "Shared" (FREE)
   - Selecione a região mais próxima
   - Clique em "Create Cluster"

3. **Configurar acesso:**
   - Em "Database Access", crie um usuário e senha
   - Em "Network Access", adicione seu IP ou `0.0.0.0/0` (todos os IPs)

4. **Obter Connection String:**
   - Clique em "Connect"
   - Escolha "Connect your application"
   - Copie a connection string

5. **Configurar no projeto:**

   Edite `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://usuario:senha@cluster.mongodb.net/whatsapp_manager?retryWrites=true&w=majority
   ```

---

## Opção 3: Docker (Rápido para Desenvolvimento)

```bash
# Baixar e executar MongoDB
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_DATABASE=whatsapp_manager \
  mongo:6.0

# Verificar se está rodando
docker ps

# Conectar
mongosh mongodb://localhost:27017
```

**Para parar:**
```bash
docker stop mongodb
```

**Para iniciar novamente:**
```bash
docker start mongodb
```

---

## Opção 4: MongoDB em Memória (Apenas Testes Rápidos)

**⚠️ Dados serão perdidos ao reiniciar!**

Esta opção é útil apenas para testar rapidamente sem instalar nada.

### Instalar dependência:

```bash
cd backend
npm install --save-dev mongodb-memory-server
```

### Modificar backend/src/config/database.js:

```javascript
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;

const connectDB = async () => {
  try {
    // Se estiver em desenvolvimento e MONGODB_URI não estiver definido
    if (process.env.NODE_ENV === 'development' && !process.env.MONGODB_URI) {
      console.log('🧪 Usando MongoDB em memória (dados temporários)');
      mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();

      await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });

      console.log(`✅ MongoDB em memória conectado`);
    } else {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });

      console.log(`✅ MongoDB conectado`);
    }
  } catch (error) {
    console.error(`❌ Erro ao conectar ao MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
```

---

## Verificar Instalação

Após instalar por qualquer método, teste:

```bash
# Tentar conectar
mongosh

# Ou com Docker
mongosh mongodb://localhost:27017

# Ou com Atlas
mongosh "mongodb+srv://cluster.mongodb.net/" --username usuario
```

Se conectar com sucesso, você verá:
```
Current Mongosh Log ID: ...
Connecting to: ...
Using MongoDB: ...
test>
```

Digite `exit` para sair.

---

## Qual opção escolher?

| Opção | Prós | Contras | Recomendado para |
|-------|------|---------|------------------|
| **Local** | Rápido, offline, controle total | Precisa instalar | Desenvolvimento sério |
| **Atlas** | Gratuito, sem instalação, backup | Precisa internet | Testes e produção |
| **Docker** | Fácil, isolado | Precisa Docker | Desenvolvimento |
| **Em Memória** | Muito rápido, zero config | Dados temporários | Testes rápidos apenas |

---

## Próximos Passos

Depois de ter o MongoDB rodando:

1. Volte para o [Quick Start Guide](QUICK_START.md)
2. Continue a partir do **Passo 5** (Criar usuário admin)

---

## Problemas Comuns

### Erro: "Connection refused"
- MongoDB não está rodando
- Verifique: `sudo systemctl status mongod`
- Inicie: `sudo systemctl start mongod`

### Erro: "Authentication failed"
- Senha incorreta no MongoDB Atlas
- Verifique o connection string
- Recrie o usuário no Atlas

### Erro: "Cannot connect to localhost:27017"
- Porta ocupada ou bloqueada
- Verifique firewall
- Tente mudar a porta no MongoDB

---

**Precisa de ajuda?** Consulte a [documentação oficial do MongoDB](https://docs.mongodb.com/manual/installation/).
