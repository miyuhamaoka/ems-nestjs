#!/bin/bash

echo "Setting up PostgreSQL database for Employee Management System..."

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "Error: PostgreSQL is not installed."
    echo "Please install PostgreSQL first:"
    echo ""
    echo "Ubuntu/Debian:"
    echo "  sudo apt update"
    echo "  sudo apt install postgresql postgresql-contrib"
    echo ""
    echo "macOS (with Homebrew):"
    echo "  brew install postgresql"
    echo "  brew services start postgresql"
    echo ""
    echo "Windows:"
    echo "  Download from https://www.postgresql.org/download/windows/"
    exit 1
fi

# Database configuration
DB_NAME="ems_nestjs"
DB_USER="postgres"
DB_PASSWORD="postgres"

echo "Database configuration:"
echo "  Database: $DB_NAME"
echo "  User: $DB_USER"
echo "  Password: $DB_PASSWORD"
echo ""

# Check if PostgreSQL service is running
if ! pg_isready -h localhost -p 5432 >/dev/null 2>&1; then
    echo "PostgreSQL service is not running. Please start it:"
    echo ""
    echo "Ubuntu/Debian:"
    echo "  sudo systemctl start postgresql"
    echo "  sudo systemctl enable postgresql"
    echo ""
    echo "macOS:"
    echo "  brew services start postgresql"
    echo ""
    echo "Windows:"
    echo "  Start PostgreSQL service from Services panel"
    exit 1
fi

echo "✓ PostgreSQL service is running"

# Function to run SQL command
run_sql() {
    local sql="$1"
    local description="$2"
    
    echo "  $description..."
    if psql -h localhost -U postgres -c "$sql" >/dev/null 2>&1; then
        echo "  ✓ $description completed"
        return 0
    else
        echo "  ❌ $description failed"
        return 1
    fi
}

# Create database and user
echo "Setting up database..."

# Check if database exists
if psql -h localhost -U postgres -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
    echo "  Database '$DB_NAME' already exists"
    read -p "  Do you want to recreate it? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        run_sql "DROP DATABASE IF EXISTS $DB_NAME;" "Dropping existing database"
        run_sql "CREATE DATABASE $DB_NAME;" "Creating database"
    fi
else
    run_sql "CREATE DATABASE $DB_NAME;" "Creating database"
fi

# Set password for postgres user (if needed)
echo "  Setting up database user..."
if psql -h localhost -U postgres -c "ALTER USER postgres PASSWORD '$DB_PASSWORD';" >/dev/null 2>&1; then
    echo "  ✓ Database user configured"
else
    echo "  ⚠️  Could not set password for postgres user (may already be set)"
fi

# Test database connection
echo "Testing database connection..."
if psql -h localhost -U postgres -d "$DB_NAME" -c "SELECT 1;" >/dev/null 2>&1; then
    echo "✓ Database connection successful"
else
    echo "❌ Database connection failed"
    echo "Please check your PostgreSQL configuration"
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f "backend/.env" ]; then
    echo "Creating backend/.env file..."
    cp backend/.env.example backend/.env
    echo "✓ Created backend/.env from example"
else
    echo "✓ backend/.env already exists"
fi

echo ""
echo "🎉 Database setup completed successfully!"
echo ""

# Ask if user wants to seed test data
read -p "Do you want to populate the database with test data? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📊 Setting up test data..."
    
    # Check if backend dependencies are installed
    if [ ! -d "backend/node_modules" ]; then
        echo "Installing backend dependencies..."
        cd backend && npm install && cd ..
    fi
    
    # Run database seeding
    echo "Populating database with test data..."
    cd backend
    if npm run db:seed; then
        echo "✅ Test data populated successfully!"
    else
        echo "❌ Failed to populate test data"
        echo "You can run 'npm run db:seed' manually from the backend directory"
    fi
    cd ..
fi

echo ""
echo "Database details:"
echo "  Host: localhost"
echo "  Port: 5432"
echo "  Database: $DB_NAME"
echo "  Username: $DB_USER"
echo "  Password: $DB_PASSWORD"
echo ""
echo "Next steps:"
echo "  1. Review and update backend/.env if needed"
echo "  2. Run './start-servers.sh' to start the application"
echo "  3. The application will run database migrations automatically"
echo ""
echo "Database management commands:"
echo "  Seed test data: cd backend && npm run db:seed"
echo "  Reset database: cd backend && npm run db:reset"
echo ""
echo "Useful PostgreSQL commands:"
echo "  Connect to database: psql -h localhost -U postgres -d $DB_NAME"
echo "  List databases: psql -h localhost -U postgres -l"
echo "  Check service status: pg_isready -h localhost -p 5432"