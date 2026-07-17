#!/bin/bash
cd "$(dirname "$0")"
echo "🚀 Iniciando Self-Scheduler..."
echo ""

# Install backend deps if needed
if [ ! -d "backend/node_modules" ]; then
  echo "📦 Instalando dependencias del backend..."
  cd backend && npm install && cd ..
fi

# Install frontend deps if needed
if [ ! -d "frontend/node_modules" ]; then
  echo "📦 Instalando dependencias del frontend..."
  cd frontend && npm install && cd ..
fi

# Build frontend if not built
if [ ! -d "frontend/dist" ]; then
  echo "🏗️  Construyendo frontend..."
  cd frontend && npx vite build && cd ..
fi

echo "✅ Iniciando servidor..."
echo "   Abre http://localhost:3001 en tu navegador"
echo ""
cd backend && node src/index.js
