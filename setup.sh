#!/bin/bash

echo "🚀 Setting up Todo & Chat Application"
echo "======================================"

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install

echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Ensure MongoDB is running on your system"
echo "2. Update the .env file in the backend directory with your MongoDB URI and JWT secret"
echo "3. Start the backend: cd backend && npm run dev"
echo "4. Start the frontend: cd frontend && npm start"
echo ""
echo "🌐 The application will be available at http://localhost:3000"
echo "📡 The API will be available at http://localhost:5000"