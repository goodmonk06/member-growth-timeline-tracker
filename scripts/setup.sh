#!/bin/bash

# Setup script for Member Growth Timeline Tracker
# This script helps you get the project running locally

set -e

echo "🚀 Setting up Member Growth Timeline Tracker..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
  echo "❌ Docker is not running. Please start Docker and try again."
  exit 1
fi

echo "✅ Docker is running"

# Check if .env exists
if [ ! -f .env ]; then
  echo "📝 Creating .env file from .env.example..."
  cp .env.example .env
  echo "✅ .env file created"
else
  echo "✅ .env file already exists"
fi

# Start PostgreSQL
echo ""
echo "🐘 Starting PostgreSQL with Docker Compose..."
docker-compose up -d

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Check if PostgreSQL is healthy
until docker-compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; do
  echo "⏳ Still waiting for PostgreSQL..."
  sleep 2
done

echo "✅ PostgreSQL is ready"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo ""
  echo "📦 Installing dependencies..."
  npm install
  echo "✅ Dependencies installed"
fi

# Generate Prisma Client
echo ""
echo "🔨 Generating Prisma Client..."
npx prisma generate

# Run database migrations
echo ""
echo "🗄️  Running database migrations..."
npx prisma db push

# Seed the database
echo ""
echo "🌱 Seeding database with example data..."
npm run db:seed

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Start the development server: npm run dev"
echo "   2. Open http://localhost:3000"
echo "   3. View demo timeline: http://localhost:3000/members/demo/growth"
echo ""
echo "🛠️  Useful commands:"
echo "   - npm run dev          Start development server"
echo "   - npm run db:studio    Open Prisma Studio (database GUI)"
echo "   - npm run db:seed      Re-seed the database"
echo "   - npm test            Run tests"
echo ""
