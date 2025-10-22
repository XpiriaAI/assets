#!/bin/bash

echo "================================"
echo "Verificando Requisitos"
echo "================================"
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Contador de problemas
ISSUES=0

# Verificar Node.js
echo -n "Verificando Node.js... "
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✓${NC} Instalado ($NODE_VERSION)"
else
    echo -e "${RED}✗${NC} Não encontrado"
    echo "  Instale em: https://nodejs.org/"
    ((ISSUES++))
fi

# Verificar npm
echo -n "Verificando npm... "
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}✓${NC} Instalado ($NPM_VERSION)"
else
    echo -e "${RED}✗${NC} Não encontrado"
    ((ISSUES++))
fi

# Verificar MongoDB
echo -n "Verificando MongoDB... "
if command -v mongod &> /dev/null; then
    MONGO_VERSION=$(mongod --version | grep "db version" | head -1)
    echo -e "${GREEN}✓${NC} Instalado"

    # Tentar verificar se está rodando
    if pgrep -x "mongod" > /dev/null; then
        echo -e "  ${GREEN}✓${NC} MongoDB está rodando"
    else
        echo -e "  ${YELLOW}⚠${NC} MongoDB não está rodando"
        echo "  Execute: sudo systemctl start mongod"
    fi
elif nc -z localhost 27017 2>/dev/null; then
    echo -e "${YELLOW}⚠${NC} MongoDB rodando (mas comando mongod não encontrado)"
    echo "  Pode estar usando Docker ou MongoDB Atlas"
else
    echo -e "${RED}✗${NC} Não encontrado e não está rodando"
    echo "  Veja: ./INSTALL_MONGODB.md"
    ((ISSUES++))
fi

echo ""
echo "Verificando estrutura do projeto:"
echo ""

# Verificar diretórios
echo -n "Verificando diretório backend... "
if [ -d "backend" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${RED}✗${NC}"
    ((ISSUES++))
fi

echo -n "Verificando diretório frontend... "
if [ -d "frontend" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${RED}✗${NC}"
    ((ISSUES++))
fi

# Verificar dependências
echo -n "Verificando dependências do backend... "
if [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Não instaladas"
    echo "  Execute: cd backend && npm install"
fi

echo -n "Verificando dependências do frontend... "
if [ -d "frontend/node_modules" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Não instaladas"
    echo "  Execute: cd frontend && npm install"
fi

# Verificar arquivos .env
echo -n "Verificando backend/.env... "
if [ -f "backend/.env" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Não encontrado"
    echo "  Execute: cp backend/.env.example backend/.env"
fi

echo -n "Verificando frontend/.env... "
if [ -f "frontend/.env" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Não encontrado"
    echo "  Execute: cp frontend/.env.example frontend/.env"
fi

echo ""
echo "================================"
echo "Resumo:"
echo "================================"
echo ""

if [ $ISSUES -eq 0 ]; then
    echo -e "${GREEN}✓ Tudo pronto!${NC}"
    echo ""
    echo "Próximos passos:"
    echo "1. Configure backend/.env se necessário"
    echo "2. Execute: cd backend && node src/utils/seedAdmin.js"
    echo "3. Execute: ./start.sh"
else
    echo -e "${RED}✗ Encontrados $ISSUES problemas${NC}"
    echo ""
    echo "Resolva os problemas acima antes de continuar."
    echo "Consulte o QUICK_START.md para mais detalhes."
fi

echo ""
