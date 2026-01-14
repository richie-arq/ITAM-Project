# IT Asset Management System - Initialization Script (PowerShell)

Write-Host "=== IT Asset Management System - Initialization Script ===" -ForegroundColor Green
Write-Host ""

# Load environment variables if .env exists
if (Test-Path ".env") {
    Write-Host "Loading environment variables from .env"
    Get-Content .env | Where-Object { $_ -notmatch '^#' } | ForEach-Object {
        $var = $_.Split('=', 2)
        [Environment]::SetEnvironmentVariable($var[0], $var[1])
    }
} else {
    Write-Host "Warning: .env file not found. Using defaults."
}

# Python version check
Write-Host "Checking Python version..."
python --version

# Install dependencies
Write-Host ""
Write-Host "Installing Python dependencies..."
pip install -r requirements.txt

# Create logs directory
Write-Host "Creating logs directory..."
New-Item -ItemType Directory -Force -Path logs | Out-Null

# Run Alembic migrations
Write-Host ""
Write-Host "Running database migrations..."
alembic upgrade head

Write-Host ""
Write-Host "=== Initialization Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "To start the application:"
Write-Host "  - Using Docker Compose: docker-compose up"
Write-Host "  - Local development: uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
Write-Host ""
Write-Host "API Documentation:"
Write-Host "  - Swagger UI: http://localhost:8000/docs"
Write-Host "  - ReDoc: http://localhost:8000/redoc"
Write-Host ""
