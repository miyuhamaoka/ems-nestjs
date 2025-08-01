#!/bin/bash

echo "Starting Employee Management System (Local Development)..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js first."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "Error: npm is not installed. Please install npm first."
    exit 1
fi

# Check if PostgreSQL is installed and running
if ! command -v psql &> /dev/null; then
    echo "Warning: PostgreSQL client (psql) is not found."
    echo "Please make sure PostgreSQL is installed and running on your system."
    echo "Visit: https://www.postgresql.org/download/"
fi

# Check if we're in the correct directory
if [ ! -f "package.json" ]; then
    echo "Error: Please run this script from the ems-nestjs directory"
    echo "Current directory: $(pwd)"
    exit 1
fi

# Function to check if a port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0  # Port is in use
    else
        return 1  # Port is free
    fi
}

# Check if ports are available
if check_port 3000; then
    echo "Warning: Port 3000 is already in use. Please stop the service using this port."
    echo "You can find the process with: lsof -i :3000"
fi

if check_port 3001; then
    echo "Warning: Port 3001 is already in use. Please stop the service using this port."
    echo "You can find the process with: lsof -i :3001"
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing root dependencies..."
    npm install
fi

if [ ! -d "backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

# Check if .env file exists in backend
if [ ! -f "backend/.env" ]; then
    echo "Creating backend .env file from example..."
    if [ -f "backend/.env.example" ]; then
        cp backend/.env.example backend/.env
        echo "⚠️  Please update backend/.env with your database configuration"
    else
        echo "Warning: backend/.env.example not found. Please create backend/.env manually."
    fi
fi

# Check database connection
echo "Checking database connection..."
if command -v psql &> /dev/null; then
    # Try to connect to the database (assuming default settings)
    if psql -h localhost -U postgres -d ems_nestjs -c "SELECT 1;" >/dev/null 2>&1; then
        echo "✓ Database connection successful"
    else
        echo "⚠️  Database connection failed. Please ensure:"
        echo "   1. PostgreSQL is running"
        echo "   2. Database 'ems_nestjs' exists"
        echo "   3. User 'postgres' has access"
        echo "   4. backend/.env has correct database settings"
    fi
fi

# Run database migrations
echo "Running database migrations..."
cd backend
if npm run migration:run >/dev/null 2>&1; then
    echo "✓ Database migrations completed"
else
    echo "⚠️  Database migrations failed. Please check your database configuration."
fi
cd ..

echo ""
echo "🚀 Starting services..."

# Start backend in background
echo "Starting backend server..."
cd backend
npm run start:dev > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 5

# Start frontend in background
echo "Starting frontend server..."
cd frontend
npm start > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Save PIDs for later cleanup
echo $BACKEND_PID > backend.pid
echo $FRONTEND_PID > frontend.pid

# Wait for services to be ready
echo "Waiting for services to be ready..."
sleep 10

# Check service health
echo "Checking service health..."

# Check Backend
if curl -s http://localhost:3001/health >/dev/null 2>&1; then
    echo "✓ Backend is responding on port 3001"
else
    echo "⚠️  Backend may not be ready yet on port 3001"
    echo "   Check backend.log for details"
fi

# Check Frontend
if curl -s http://localhost:3000 >/dev/null 2>&1; then
    echo "✓ Frontend is responding on port 3000"
else
    echo "⚠️  Frontend may not be ready yet on port 3000"
    echo "   Check frontend.log for details"
fi

echo ""
echo "🎉 Employee Management System is running!"
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:3001"
echo "📚 API Documentation: http://localhost:3001/api-docs"
echo "❤️  Health Check: http://localhost:3001/health"
echo ""
echo "📋 Useful commands:"
echo "   View backend logs: tail -f backend.log"
echo "   View frontend logs: tail -f frontend.log"
echo "   Stop services: ./stop-servers.sh"
echo ""
echo "💡 Database Setup:"
echo "   Make sure PostgreSQL is running and configured in backend/.env"
echo "   Default database: ems_nestjs"
echo "   Default user: postgres"
echo ""
echo "Services are running in the background. Press Ctrl+C to stop or use ./stop-servers.sh"

# Keep script running and handle Ctrl+C
trap 'echo ""; echo "Stopping services..."; ./stop-servers.sh; exit 0' INT

# Wait for user input or keep running
while true; do
    sleep 1
done