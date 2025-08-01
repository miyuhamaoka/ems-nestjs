#!/bin/bash

echo "Stopping Employee Management System..."

# Function to kill process by PID file
kill_by_pid_file() {
    local pid_file=$1
    local service_name=$2
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if kill -0 "$pid" 2>/dev/null; then
            echo "Stopping $service_name (PID: $pid)..."
            kill "$pid"
            sleep 2
            # Force kill if still running
            if kill -0 "$pid" 2>/dev/null; then
                echo "Force stopping $service_name..."
                kill -9 "$pid"
            fi
        fi
        rm -f "$pid_file"
    fi
}

# Stop backend
kill_by_pid_file "backend.pid" "backend"

# Stop frontend
kill_by_pid_file "frontend.pid" "frontend"

# Kill any remaining Node.js processes on ports 3000 and 3001
echo "Checking for remaining processes on ports 3000 and 3001..."

# Kill processes on port 3000 (frontend)
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "Stopping process on port 3000..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null || true
fi

# Kill processes on port 3001 (backend)
if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "Stopping process on port 3001..."
    lsof -ti:3001 | xargs kill -9 2>/dev/null || true
fi

# Clean up log files (optional)
if [ -f "backend.log" ]; then
    echo "Cleaning up backend.log..."
    rm -f backend.log
fi

if [ -f "frontend.log" ]; then
    echo "Cleaning up frontend.log..."
    rm -f frontend.log
fi

echo ""
echo "✅ All services stopped successfully!"
echo ""
echo "To start services again, run: ./start-servers.sh"