#!/bin/bash

# Script para iniciar o aplicativo WhatsApp Group Manager

echo "================================"
echo "WhatsApp Group Manager - Setup"
echo "================================"
echo ""

# Verificar se está no diretório correto
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo "❌ Erro: Execute este script na pasta raiz do projeto (assets/)"
    exit 1
fi

# Instalar dependências do Backend
echo "📦 Instalando dependências do Backend..."
cd backend
npm install

if [ $? -ne 0 ]; then
    echo "❌ Erro ao instalar dependências do backend"
    exit 1
fi

# Criar .env do backend se não existir
if [ ! -f ".env" ]; then
    echo "📝 Criando arquivo .env do backend..."
    cp .env.example .env
    echo "⚠️  IMPORTANTE: Configure o arquivo backend/.env com suas credenciais!"
fi

cd ..

# Instalar dependências do Frontend
echo "📦 Instalando dependências do Frontend..."
cd frontend
npm install

if [ $? -ne 0 ]; then
    echo "❌ Erro ao instalar dependências do frontend"
    exit 1
fi

# Criar .env do frontend se não existir
if [ ! -f ".env" ]; then
    echo "📝 Criando arquivo .env do frontend..."
    cp .env.example .env
fi

cd ..

echo ""
echo "✅ Setup concluído com sucesso!"
echo ""
echo "================================"
echo "Próximos passos:"
echo "================================"
echo ""
echo "1. Configure o arquivo backend/.env com:"
echo "   - MONGODB_URI (MongoDB connection string)"
echo "   - EVOLUTION_API_URL (URL da Evolution API)"
echo "   - EVOLUTION_API_KEY (API Key da Evolution)"
echo ""
echo "2. Inicie o MongoDB (se local):"
echo "   mongod"
echo ""
echo "3. Crie o usuário admin:"
echo "   cd backend && node src/utils/seedAdmin.js"
echo ""
echo "4. Execute o script de inicialização:"
echo "   ./start.sh"
echo ""
