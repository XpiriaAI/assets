# Guia de Deployment

## Opções de Deploy

### 1. Deploy em VPS (Ubuntu/Debian)

#### Requisitos
- Ubuntu 20.04+ ou Debian 11+
- Node.js 18+
- MongoDB
- Nginx (opcional, para proxy reverso)
- PM2 (gerenciador de processos)

#### Passo a passo

1. **Atualizar sistema e instalar dependências**
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git nginx
```

2. **Instalar Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

3. **Instalar MongoDB**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

4. **Clonar e configurar o projeto**
```bash
cd /var/www
sudo git clone <seu-repositorio> whatsapp-manager
cd whatsapp-manager
sudo chown -R $USER:$USER .
```

5. **Configurar Backend**
```bash
cd backend
npm install --production
cp .env.example .env
nano .env  # Editar com suas configurações
```

Configurações importantes no `.env`:
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://localhost:27017/whatsapp_manager
JWT_SECRET=<gerar_secret_seguro>
EVOLUTION_API_URL=<sua_url_evolution_api>
EVOLUTION_API_KEY=<sua_api_key>
```

6. **Criar usuário admin**
```bash
node src/utils/seedAdmin.js
```

7. **Instalar PM2**
```bash
sudo npm install -g pm2
```

8. **Iniciar backend com PM2**
```bash
pm2 start src/server.js --name whatsapp-backend
pm2 save
pm2 startup
```

9. **Configurar Frontend**
```bash
cd ../frontend
npm install
```

Criar `.env`:
```env
VITE_API_URL=https://seu-dominio.com/api
```

10. **Build do Frontend**
```bash
npm run build
```

11. **Configurar Nginx**
```bash
sudo nano /etc/nginx/sites-available/whatsapp-manager
```

Adicionar configuração:
```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    # Frontend
    location / {
        root /var/www/whatsapp-manager/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

12. **Ativar site**
```bash
sudo ln -s /etc/nginx/sites-available/whatsapp-manager /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

13. **Configurar SSL com Let's Encrypt (opcional)**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d seu-dominio.com
```

---

### 2. Deploy com Docker

#### Criar Dockerfile do Backend

`backend/Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 5000

CMD ["node", "src/server.js"]
```

#### Criar Dockerfile do Frontend

`frontend/Dockerfile`:
```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### Criar docker-compose.yml

`docker-compose.yml`:
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6.0
    container_name: whatsapp-mongodb
    restart: always
    volumes:
      - mongodb_data:/data/db
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_DATABASE: whatsapp_manager

  backend:
    build: ./backend
    container_name: whatsapp-backend
    restart: always
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongodb:27017/whatsapp_manager
      - JWT_SECRET=${JWT_SECRET}
      - EVOLUTION_API_URL=${EVOLUTION_API_URL}
      - EVOLUTION_API_KEY=${EVOLUTION_API_KEY}
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    container_name: whatsapp-frontend
    restart: always
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mongodb_data:
```

#### Deploy com Docker
```bash
# Build e iniciar
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar
docker-compose down
```

---

### 3. Deploy na Vercel (Frontend) + Railway (Backend)

#### Backend no Railway

1. Criar conta no [Railway](https://railway.app)
2. Conectar repositório GitHub
3. Adicionar MongoDB como serviço
4. Configurar variáveis de ambiente
5. Deploy automático

#### Frontend na Vercel

1. Criar conta na [Vercel](https://vercel.com)
2. Importar projeto do GitHub
3. Configurar build:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Adicionar variável de ambiente:
   - `VITE_API_URL`: URL do backend no Railway
5. Deploy automático

---

### 4. Deploy na AWS (EC2 + RDS)

#### Configurar EC2

1. Criar instância EC2 (Ubuntu 20.04)
2. Configurar Security Groups:
   - HTTP (80)
   - HTTPS (443)
   - SSH (22)
   - Custom TCP (5000) para backend

3. Conectar via SSH e seguir passos do deploy em VPS

#### Configurar RDS (MongoDB Atlas)

1. Criar cluster no [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Configurar network access (IP do EC2)
3. Obter connection string
4. Atualizar `MONGODB_URI` no `.env`

---

## Monitoramento

### PM2 Monitoring
```bash
# Ver status
pm2 status

# Ver logs
pm2 logs whatsapp-backend

# Monitoramento em tempo real
pm2 monit

# Restart
pm2 restart whatsapp-backend
```

### Logs do Nginx
```bash
# Access logs
sudo tail -f /var/log/nginx/access.log

# Error logs
sudo tail -f /var/log/nginx/error.log
```

---

## Backup

### Backup do MongoDB
```bash
# Criar backup
mongodump --db whatsapp_manager --out /backup/$(date +%Y%m%d)

# Restaurar backup
mongorestore --db whatsapp_manager /backup/20240115/whatsapp_manager
```

### Backup automatizado (cron)
```bash
# Editar crontab
crontab -e

# Adicionar linha (backup diário às 2h da manhã)
0 2 * * * mongodump --db whatsapp_manager --out /backup/$(date +\%Y\%m\%d)
```

---

## Performance

### Otimizações Nginx
```nginx
# Adicionar ao server block
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;

# Cache de assets estáticos
location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### PM2 Cluster Mode
```bash
# Iniciar com múltiplas instâncias
pm2 start src/server.js -i max --name whatsapp-backend
```

---

## Segurança

1. **Firewall**
```bash
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

2. **Fail2ban** (proteção contra brute force)
```bash
sudo apt install fail2ban
sudo systemctl enable fail2ban
```

3. **Variáveis de ambiente**
- Nunca commitar `.env`
- Usar secrets managers em produção
- Rotacionar JWT_SECRET regularmente

4. **HTTPS obrigatório**
- Sempre usar SSL/TLS
- Redirecionar HTTP para HTTPS

---

## Troubleshooting

### Backend não inicia
```bash
# Verificar logs
pm2 logs whatsapp-backend

# Verificar se porta está em uso
sudo lsof -i :5000

# Reiniciar MongoDB
sudo systemctl restart mongod
```

### Frontend não carrega
```bash
# Verificar build
cd frontend && npm run build

# Verificar Nginx
sudo nginx -t
sudo systemctl status nginx
```

### Problemas de permissão
```bash
# Ajustar permissões
sudo chown -R $USER:$USER /var/www/whatsapp-manager
sudo chmod -R 755 /var/www/whatsapp-manager
```
