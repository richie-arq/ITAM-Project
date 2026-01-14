#!/bin/bash

set -e

echo "=== IT Asset Management System - Initialization Script ==="
echo ""

# Load environment variables if .env exists
if [ -f .env ]; then
    echo "Loading environment variables from .env"
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "Warning: .env file not found. Using defaults."
fi

# Python version check
echo "Checking Python version..."
python --version || python3 --version

# Install dependencies
echo ""
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Create logs directory
echo "Creating logs directory..."
mkdir -p logs

# Run Alembic migrations
echo ""
echo "Running database migrations..."
alembic upgrade head

echo ""
echo "=== Initialization Complete ==="
echo ""
echo "To start the application:"
echo "  - Using Docker Compose: docker-compose up"
echo "  - Local development: uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
echo ""
echo "API Documentation:"
echo "  - Swagger UI: http://localhost:8000/docs"
echo "  - ReDoc: http://localhost:8000/redoc"
echo ""
