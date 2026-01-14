# Quick Start Guide - IT Asset Management System

**Get the system running in 5 minutes!**

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+

(Or Python 3.11+ and PostgreSQL 13+ for local development)

---

## Option 1: Docker Compose (30 seconds) ⚡

### 1. Clone and Setup

```bash
cd AssetManagement
cp .env.example .env
```

### 2. Start Services

```bash
docker-compose up -d
```

### 3. Access API

Open browser: **http://localhost:8000/docs**

Done! The API is running with Swagger UI for testing.

---

## Option 2: Local Development (5 minutes)

### 1. Setup Python Environment

```bash
# Create virtual environment
python -m venv venv

# Activate it
source venv/bin/activate     # Linux/Mac
# OR
venv\Scripts\activate        # Windows
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Database

Edit `.env`:
```bash
cp .env.example .env
```

Make sure PostgreSQL is running and credentials match.

### 4. Run Migrations

```bash
alembic upgrade head
```

### 5. Start Server

```bash
uvicorn app.main:app --reload
```

Visit: **http://localhost:8000/docs**

---

## First Steps After Startup

### 1. Check Health

```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "app": "IT Asset Management System",
  "version": "1.0.0",
  "environment": "development"
}
```

### 2. Create Test Data

#### Create a Location

```bash
curl -X POST http://localhost:8000/api/locations \
  -H "Content-Type: application/json" \
  -d '{
    "building": "Main Building",
    "floor": "2",
    "area": "IT Department"
  }'
```

#### Create a User

```bash
curl -X POST http://localhost:8000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Juan",
    "last_name": "Pérez",
    "email": "juan@company.com",
    "department": "IT",
    "cost_center": "IT001"
  }'
```

#### Create an Asset

```bash
curl -X POST http://localhost:8000/api/assets \
  -H "Content-Type: application/json" \
  -d '{
    "internal_id": "LAP-001",
    "asset_type": "laptop",
    "brand": "Lenovo",
    "model": "ThinkPad T14",
    "serial_number": "ABC123456",
    "purchase_date": "2024-01-15",
    "warranty_start": "2024-01-15",
    "warranty_end": "2025-01-15",
    "status": "activo",
    "location_id": 1,
    "assigned_user_id": 1,
    "cost_center": "IT001",
    "asset_tag": "100001",
    "vendor": "Lenovo",
    "acquisition_cost": 1200.00,
    "owner": "IT Department"
  }'
```

### 3. List Assets

```bash
curl http://localhost:8000/api/assets
```

### 4. Check Audit Log

```bash
curl http://localhost:8000/api/audit-log
```

---

## Using Swagger UI

1. Open: **http://localhost:8000/docs**
2. Click on any endpoint (green/orange buttons)
3. Click "Try it out"
4. Enter data and click "Execute"
5. See the response immediately

---

## Useful Commands

### Docker Compose Commands

```bash
# View logs
docker-compose logs -f backend

# Restart services
docker-compose restart

# Stop services
docker-compose down

# Remove data (careful!)
docker-compose down -v

# Check status
docker-compose ps
```

### Local Development Commands

```bash
# Install dependencies
pip install -r requirements.txt

# Run database migrations
alembic upgrade head

# Create new migration
alembic revision --autogenerate -m "description"

# Run tests
pytest -v

# Stop server
Ctrl+C
```

### Using Makefile

```bash
make help           # Show all commands
make docker-up      # Start Docker
make docker-down    # Stop Docker
make run            # Run dev server
make migrate        # Run migrations
make test           # Run tests
```

---

## API Response Format

### Success Response

```json
{
  "id": 1,
  "internal_id": "LAP-001",
  "asset_type": "laptop",
  "brand": "Lenovo",
  "model": "ThinkPad T14",
  "serial_number": "ABC123456",
  "status": "activo",
  "location_id": 1,
  "assigned_user_id": 1,
  "created_at": "2024-01-15T10:30:00",
  "updated_at": "2024-01-15T10:30:00"
}
```

### List Response (Paginated)

```json
{
  "data": [
    { "id": 1, "internal_id": "LAP-001", ... },
    { "id": 2, "internal_id": "LAP-002", ... }
  ],
  "total": 2,
  "limit": 20,
  "offset": 0,
  "pages": 1
}
```

### Error Response

```json
{
  "detail": "Asset 999 not found"
}
```

---

## Common Tasks

### Export Assets to CSV

```bash
curl http://localhost:8000/api/assets/export/csv -o assets.csv
```

### Export Assets to XLSX

```bash
curl http://localhost:8000/api/assets/export/xlsx -o assets.xlsx
```

### Search Assets

```bash
curl "http://localhost:8000/api/assets/search/query?q=LAP-001"
```

### Filter Assets

```bash
# By type
curl "http://localhost:8000/api/assets?asset_type=laptop"

# By status
curl "http://localhost:8000/api/assets?status=activo"

# By location
curl "http://localhost:8000/api/assets?location_id=1"

# Multiple filters
curl "http://localhost:8000/api/assets?asset_type=laptop&status=activo&limit=10"
```

### Reassign Asset

```bash
curl -X PATCH "http://localhost:8000/api/assets/1/assign?user_id=2"
```

### Change Asset Status

```bash
curl -X PATCH "http://localhost:8000/api/assets/1/status?status=en_reparacion"
```

### Get Audit Trail

```bash
curl "http://localhost:8000/api/audit-log/entity/Asset/1"
```

---

## Troubleshooting

### Issue: "Connection refused"

**Solution**: Make sure Docker is running
```bash
docker ps  # Should show containers
```

### Issue: "Database error"

**Solution**: Reset and restart
```bash
docker-compose down -v  # Remove volumes
docker-compose up -d    # Restart fresh
```

### Issue: "Port already in use"

**Solution**: Check what's using the port
```bash
# Linux/Mac
lsof -i :8000

# Windows
netstat -ano | findstr :8000
```

### Issue: "Migration failed"

**Solution**: Check logs and retry
```bash
docker-compose logs backend
docker-compose exec backend alembic upgrade head
```

---

## Environment Variables

Default values are fine for development. For production, edit `.env`:

```bash
# Database
POSTGRES_USER=asset_user              # Change in production
POSTGRES_PASSWORD=asset_password      # MUST change!
POSTGRES_DB=asset_management
POSTGRES_PORT=5432

# Application
APP_ENV=development                   # Change to 'production'
LOG_LEVEL=INFO                        # Change to WARNING for production
SECRET_KEY=dev-secret-key             # MUST change!

# API
API_PORT=8000
```

---

## Next Steps

1. **Read full documentation**: See `README.md`
2. **Explore all endpoints**: Visit `/docs`
3. **Check examples**: See `docs/API_EXAMPLES.md`
4. **Deploy to production**: See `docs/DEPLOYMENT.md`
5. **Write tests**: Add tests to `app/tests/`

---

## API Documentation

- **Interactive**: http://localhost:8000/docs (Swagger UI)
- **Static**: http://localhost:8000/redoc (ReDoc)
- **Full Docs**: `README.md`
- **Examples**: `docs/API_EXAMPLES.md`

---

## Support

For issues:
1. Check logs: `docker-compose logs -f`
2. Verify health: `curl http://localhost:8000/health`
3. See `docs/API_EXAMPLES.md` for endpoint examples
4. Review `README.md` for architecture details

---

**That's it! You're ready to use the IT Asset Management System.**

For complete documentation, see **README.md**
