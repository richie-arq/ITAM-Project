# IT Asset Management System - Phase 1

Un sistema completo de gestión de activos IT desarrollado con **FastAPI**, **PostgreSQL**, **SQLAlchemy** y **Docker**. Implementa arquitectura limpia, SOLID principles, y seguridad baseline.

## Características

### Módulos Principales

- **Activos (Assets)**: CRUD completo con validaciones, filtrado avanzado y búsqueda
- **Ubicaciones (Locations)**: Gestión de edificios, pisos y áreas
- **Usuarios (Users)**: Gestión de usuarios internos y asignación de activos
- **Auditoría**: Registro completo de todas las operaciones (create, update, delete, reassign, status_change)
- **Exportación**: CSV y XLSX filtrados

### Tipos de Activos Soportados

- Desktops, Laptops, Servidores
- Switches, Routers, Firewalls, APs
- Impresoras, Celulares, Tablets, Monitores, Periféricos

### Campos de Activos

- `internal_id` (único, requerido)
- `asset_type` (enumerado)
- `brand`, `model`, `serial_number` (único)
- `part_number`, `purchase_date`, `warranty_start`, `warranty_end`
- `status` (activo, en_reparacion, en_inventario, baja)
- `location_id`, `assigned_user_id` (opcional)
- `cost_center`, `rfid_qr` (opcional), `asset_tag` (único, numérico)
- `vendor`, `acquisition_cost`, `owner`

## Estructura del Proyecto

```
AssetManagement/
├── app/
│   ├── api/                  # FastAPI routers (endpoints)
│   │   ├── assets.py        # Asset endpoints
│   │   ├── locations.py     # Location endpoints
│   │   ├── users.py         # User endpoints
│   │   └── audit_log.py     # Audit log endpoints
│   ├── models/              # SQLAlchemy models
│   │   ├── asset.py
│   │   ├── location.py
│   │   ├── user.py
│   │   └── audit_log.py
│   ├── schemas/             # Pydantic schemas (request/response)
│   ├── services/            # Business logic layer
│   ├── repositories/        # Data access layer
│   ├── db/                  # Database configuration
│   ├── utils/               # Utilities (export, validators, logging)
│   ├── tests/               # Unit tests
│   ├── config.py            # Configuration settings
│   └── main.py              # FastAPI app entry point
├── alembic/                 # Database migrations
│   ├── env.py
│   ├── script.py.mako
│   └── versions/
├── scripts/                 # Initialization scripts
│   ├── init.sh             # Linux/Mac initialization
│   └── init.ps1            # Windows initialization
├── Dockerfile              # Multi-stage Docker build
├── docker-compose.yml      # Docker Compose configuration
├── requirements.txt        # Python dependencies
├── alembic.ini            # Alembic configuration
├── .env.example           # Environment variables template
├── Makefile               # Development commands
└── README.md              # This file
```

## Instalación y Despliegue

### Opción 1: Docker Compose (Recomendado)

**Requisitos:**
- Docker 20.10+
- Docker Compose 2.0+

**Pasos:**

1. Clone el repositorio:
```bash
git clone <repo-url>
cd AssetManagement
```

2. Configure variables de entorno:
```bash
cp .env.example .env
# Edite .env si es necesario
```

3. Inicie los servicios:
```bash
docker-compose up -d
```

4. Verifique el estado:
```bash
docker-compose logs -f backend
```

5. Acceda a la API:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- Health check: http://localhost:8000/health

**Detener servicios:**
```bash
docker-compose down
```

### Opción 2: Desarrollo Local

**Requisitos:**
- Python 3.11+
- PostgreSQL 13+

**Pasos:**

1. Clone el repositorio:
```bash
git clone <repo-url>
cd AssetManagement
```

2. Configure variables de entorno:
```bash
cp .env.example .env
# Edite .env con su configuración de base de datos
```

3. Cree y active el entorno virtual:
```bash
# Linux/Mac
python -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\Scripts\activate
```

4. Instale dependencias:
```bash
pip install -r requirements.txt
```

5. Ejecute migraciones:
```bash
alembic upgrade head
```

6. Inicie el servidor de desarrollo:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

7. Acceda a la API en http://localhost:8000/docs

## Variables de Entorno

```bash
# Database
POSTGRES_USER=asset_user
POSTGRES_PASSWORD=asset_password
POSTGRES_DB=asset_management
POSTGRES_PORT=5432

# Application
APP_ENV=development|production
LOG_LEVEL=DEBUG|INFO|WARNING|ERROR
SECRET_KEY=your-secret-key

# API
API_PORT=8000
```

## API Endpoints

### Health Check
```
GET /health
```

### Assets (Activos)

**Create Asset**
```
POST /api/assets
Content-Type: application/json

{
  "internal_id": "DESK-001",
  "asset_type": "desktop",
  "brand": "Dell",
  "model": "OptiPlex 7090",
  "serial_number": "SN123456",
  "part_number": "PN123456",
  "purchase_date": "2023-01-15",
  "warranty_start": "2023-01-15",
  "warranty_end": "2025-01-15",
  "status": "activo",
  "location_id": 1,
  "assigned_user_id": 1,
  "cost_center": "IT001",
  "asset_tag": "123456",
  "vendor": "Dell",
  "acquisition_cost": 1500.00,
  "owner": "IT Department"
}
```

**List Assets (with filters)**
```
GET /api/assets?limit=20&offset=0&asset_type=desktop&status=activo&location_id=1
GET /api/assets?brand=Dell&vendor=Dell&cost_center=IT001
GET /api/assets?purchase_date_from=2023-01-01&purchase_date_to=2023-12-31
GET /api/assets?order_by=purchase_date&order_direction=asc
```

**Search Assets**
```
GET /api/assets/search/query?q=DESK&limit=20&offset=0
```

**Get Asset**
```
GET /api/assets/{asset_id}
```

**Update Asset**
```
PUT /api/assets/{asset_id}
```

**Assign Asset to User**
```
PATCH /api/assets/{asset_id}/assign?user_id=1
```

**Change Asset Status**
```
PATCH /api/assets/{asset_id}/status?status=en_reparacion
```

**Delete Asset**
```
DELETE /api/assets/{asset_id}
```

**Export to CSV**
```
GET /api/assets/export/csv?asset_type=desktop&status=activo
```

**Export to XLSX**
```
GET /api/assets/export/xlsx?location_id=1
```

### Locations (Ubicaciones)

**Create Location**
```
POST /api/locations
{
  "building": "Building A",
  "floor": "3",
  "area": "IT Lab",
  "description": "Main IT lab"
}
```

**List Locations**
```
GET /api/locations?limit=20&offset=0
```

**Get Location**
```
GET /api/locations/{location_id}
```

**Update Location**
```
PUT /api/locations/{location_id}
```

**Delete Location**
```
DELETE /api/locations/{location_id}
```

### Users (Usuarios)

**Create User**
```
POST /api/users
{
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "juan.perez@company.com",
  "department": "IT",
  "cost_center": "IT001"
}
```

**List Users**
```
GET /api/users?limit=20&offset=0
```

**Get User**
```
GET /api/users/{user_id}
```

**Update User**
```
PUT /api/users/{user_id}
```

**Delete User**
```
DELETE /api/users/{user_id}
```

### Audit Log (Auditoría)

**List All Audit Logs**
```
GET /api/audit-log?limit=20&offset=0
```

**Filter Audit Logs**
```
GET /api/audit-log?entity_type=Asset&action=create&actor_user_id=1
GET /api/audit-log?start_date=2023-01-01T00:00:00&end_date=2023-12-31T23:59:59
```

**Get Entity Audit Log**
```
GET /api/audit-log/entity/Asset/123
```

## Ejemplos de Uso (cURL)

### 1. Crear Ubicación

```bash
curl -X POST http://localhost:8000/api/locations \
  -H "Content-Type: application/json" \
  -d '{
    "building": "Edificio Principal",
    "floor": "2",
    "area": "IT Center",
    "description": "Centro de IT principal"
  }'
```

### 2. Crear Usuario

```bash
curl -X POST http://localhost:8000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Carlos",
    "last_name": "López",
    "email": "carlos.lopez@company.com",
    "department": "IT",
    "cost_center": "IT001"
  }'
```

### 3. Crear Activo

```bash
curl -X POST http://localhost:8000/api/assets \
  -H "Content-Type: application/json" \
  -d '{
    "internal_id": "LAP-2024-001",
    "asset_type": "laptop",
    "brand": "Lenovo",
    "model": "ThinkPad T14",
    "serial_number": "PF2CZR5H",
    "part_number": "20JRCTO1WW",
    "purchase_date": "2024-01-10",
    "warranty_start": "2024-01-10",
    "warranty_end": "2025-01-10",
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

### 4. Listar Activos con Filtros

```bash
# Por tipo y estado
curl "http://localhost:8000/api/assets?asset_type=laptop&status=activo&limit=10"

# Por rango de fecha
curl "http://localhost:8000/api/assets?purchase_date_from=2024-01-01&purchase_date_to=2024-12-31"

# Buscar
curl "http://localhost:8000/api/assets/search/query?q=LAP-2024"
```

### 5. Exportar Activos a CSV

```bash
curl -X GET "http://localhost:8000/api/assets/export/csv?asset_type=laptop" \
  -o assets.csv
```

### 6. Exportar Activos a XLSX

```bash
curl -X GET "http://localhost:8000/api/assets/export/xlsx?status=activo" \
  -o assets.xlsx
```

### 7. Reasignar Activo a Usuario

```bash
curl -X PATCH "http://localhost:8000/api/assets/1/assign?user_id=2" \
  -H "Content-Type: application/json"
```

### 8. Cambiar Estado de Activo

```bash
curl -X PATCH "http://localhost:8000/api/assets/1/status?status=en_reparacion" \
  -H "Content-Type: application/json"
```

### 9. Consultar Audit Log

```bash
# Todos los logs
curl "http://localhost:8000/api/audit-log?limit=20"

# Por entidad
curl "http://localhost:8000/api/audit-log/entity/Asset/1"

# Filtrado por acción
curl "http://localhost:8000/api/audit-log?action=create&limit=20"
```

### 10. Eliminar Activo

```bash
curl -X DELETE http://localhost:8000/api/assets/1
```

## Arquitectura y Patrones

### Clean Architecture

El proyecto sigue Clean Architecture con capas bien definidas:

1. **API Layer** (app/api/): Endpoints FastAPI
2. **Service Layer** (app/services/): Lógica de negocio
3. **Repository Layer** (app/repositories/): Acceso a datos
4. **Model Layer** (app/models/): Entidades SQLAlchemy
5. **Schema Layer** (app/schemas/): Validación Pydantic

### Principios SOLID

- **Single Responsibility**: Cada clase tiene una responsabilidad clara
- **Open/Closed**: Extensible con nuevos repositorios/servicios
- **Liskov Substitution**: BaseRepository genérico para reutilización
- **Interface Segregation**: Schemas específicos por endpoint
- **Dependency Injection**: FastAPI Depends para inyectar db

### Seguridad

- Validación de inputs server-side (Pydantic)
- SQLAlchemy ORM previene SQL injection
- Logs estructurados (JSON)
- Errores consistentes sin exposición de detalles
- Non-root user en Docker

## Desarrollo

### Ejecutar Tests

```bash
pytest -v
```

### Crear Migración Nueva

```bash
alembic revision --autogenerate -m "description"
alembic upgrade head
```

### Comandos Make

```bash
make help           # Ver todos los comandos
make install        # Instalar dependencias
make migrate        # Ejecutar migraciones
make run            # Iniciar servidor dev
make test           # Ejecutar tests
make docker-up      # Iniciar Docker
make docker-down    # Detener Docker
make clean          # Limpiar archivos generados
```

## Monitoreo y Logs

Los logs se guardan en `logs/app.log` con formato JSON para análisis:

```json
{
  "timestamp": "2024-01-15 10:30:45",
  "level": "INFO",
  "logger": "app.services.asset_service",
  "message": "Asset created: 1 - LAP-2024-001",
  "module": "asset_service",
  "function": "create_asset",
  "line": 42
}
```

## Requisitos de Hardware

**Mínimos:**
- 2 GB RAM
- 2 CPU cores
- 5 GB almacenamiento

**Recomendados:**
- 4 GB RAM
- 4 CPU cores
- 20 GB almacenamiento

## Browsers Soportados

Para la API (sin frontend en Fase 1):
- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Roadmap Futuro (Fase 2+)

- [ ] Frontend con React/Next.js
- [ ] Autenticación JWT
- [ ] Roles y permisos
- [ ] Reportes avanzados
- [ ] Integración con AD/LDAP
- [ ] Sincronización con sistemas externos
- [ ] Notificaciones por email
- [ ] Dashboard de KPIs

## Troubleshooting

### Error: "PostgreSQL connection refused"

Verifique que:
- PostgreSQL está corriendo: `docker-compose ps`
- Credenciales en .env son correctas
- Puerto 5432 no está en uso

### Error: "Alembic revision not found"

Solución:
```bash
alembic downgrade -1
alembic upgrade head
```

### Error: "Module not found"

Instale dependencias nuevamente:
```bash
pip install -r requirements.txt
```

## Soporte

Para problemas o preguntas:
- Revise los logs: `docker-compose logs backend`
- Verifique la salud: `GET /health`
- Consulte la documentación API: `/docs`

## Licencia

Copyright © 2024. Todos los derechos reservados.

## Autores

Sistema desarrollado siguiendo Clean Architecture y SOLID principles.

---

**Versión:** 1.0.0
**Última actualización:** 2024-01-15
