#!/bin/bash

# Script para iniciar o aplicativo WhatsApp Group Manager

echo "================================"
echo "Iniciando WhatsApp Group Manager"
echo "================================"
echo ""

# Verificar se está no diretório correto
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo "❌ Erro: Execute este script na pasta raiz do projeto (assets/)"
    exit 1
fi

# Verificar se as dependências estão instaladas
if [ ! -d "backend/node_modules" ]; then
    echo "❌ Backend: node_modules não encontrado. Execute ./setup.sh primeiro"
    exit 1
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "❌ Frontend: node_modules não encontrado. Execute ./setup.sh primeiro"
    exit 1
fi

# Verificar se o .env existe
if [ ! -f "backend/.env" ]; then
    echo "⚠️  Arquivo backend/.env não encontrado, criando..."
    cp backend/.env.example backend/.env
    echo "⚠️  CONFIGURE o arquivo backend/.env antes de continuar!"
    exit 1
fi

echo "🚀 Iniciando Backend na porta 5000..."
cd backend
npm run dev &
BACKEND_PID=$!

echo "Backend iniciado (PID: $BACKEND_PID)"

# Esperar backend iniciar
sleep 5

cd ..

echo "🚀 Iniciando Frontend na porta 3000..."
cd frontend
npm run dev &
FRONTEND_PID=$!

echo "Frontend iniciado (PID: $FRONTEND_PID)"

echo ""
echo "================================"
echo "✅ Aplicação iniciada!"
echo "================================"
echo ""
echo "📱 Frontend: http://localhost:3000"
echo "🔌 Backend:  http://localhost:5000"
echo ""
echo "Credenciais padrão:"
echo "📧 Email: admin@xpiria.ai"
echo "🔑 Senha: admin123"
echo ""
echo "Pressione Ctrl+C para parar os serviços"
echo ""

# Aguardar e capturar Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT

# Manter o script rodando
wait
