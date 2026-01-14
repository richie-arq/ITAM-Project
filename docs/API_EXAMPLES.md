# API Examples - IT Asset Management System

Complete collection of cURL examples for all API endpoints.

## Base URL

```
http://localhost:8000/api
```

## Health Check

```bash
curl -X GET http://localhost:8000/health
```

Response:
```json
{
  "status": "healthy",
  "app": "IT Asset Management System",
  "version": "1.0.0",
  "environment": "development"
}
```

---

## LOCATIONS (Ubicaciones)

### Create Location

```bash
curl -X POST http://localhost:8000/api/locations \
  -H "Content-Type: application/json" \
  -d '{
    "building": "Building A",
    "floor": "2",
    "area": "IT Department",
    "description": "Main IT office"
  }'
```

Response (201):
```json
{
  "id": 1,
  "building": "Building A",
  "floor": "2",
  "area": "IT Department",
  "description": "Main IT office",
  "created_at": "2024-01-15T10:30:00",
  "updated_at": "2024-01-15T10:30:00"
}
```

### List Locations

```bash
curl -X GET "http://localhost:8000/api/locations?limit=20&offset=0"
```

Response:
```json
{
  "data": [
    {
      "id": 1,
      "building": "Building A",
      "floor": "2",
      "area": "IT Department",
      "description": "Main IT office",
      "created_at": "2024-01-15T10:30:00",
      "updated_at": "2024-01-15T10:30:00"
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0,
  "pages": 1
}
```

### Get Location

```bash
curl -X GET http://localhost:8000/api/locations/1
```

### Update Location

```bash
curl -X PUT http://localhost:8000/api/locations/1 \
  -H "Content-Type: application/json" \
  -d '{
    "floor": "3",
    "description": "Updated IT office"
  }'
```

### Delete Location

```bash
curl -X DELETE http://localhost:8000/api/locations/1
```

---

## USERS (Usuarios)

### Create User

```bash
curl -X POST http://localhost:8000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Juan",
    "last_name": "Pérez",
    "email": "juan.perez@company.com",
    "department": "IT Support",
    "cost_center": "IT001"
  }'
```

Response (201):
```json
{
  "id": 1,
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "juan.perez@company.com",
  "department": "IT Support",
  "cost_center": "IT001",
  "created_at": "2024-01-15T10:35:00",
  "updated_at": "2024-01-15T10:35:00"
}
```

### List Users

```bash
curl -X GET "http://localhost:8000/api/users?limit=10&offset=0"
```

### Get User

```bash
curl -X GET http://localhost:8000/api/users/1
```

### Update User

```bash
curl -X PUT http://localhost:8000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{
    "department": "IT Infrastructure",
    "cost_center": "IT002"
  }'
```

### Delete User

```bash
curl -X DELETE http://localhost:8000/api/users/1
```

---

## ASSETS (Activos)

### Create Asset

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
    "rfid_qr": "QR123456",
    "asset_tag": "100001",
    "vendor": "Lenovo",
    "acquisition_cost": 1200.00,
    "owner": "IT Department"
  }'
```

Response (201):
```json
{
  "id": 1,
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
  "rfid_qr": "QR123456",
  "asset_tag": "100001",
  "vendor": "Lenovo",
  "acquisition_cost": 1200.00,
  "owner": "IT Department",
  "created_at": "2024-01-15T10:40:00",
  "updated_at": "2024-01-15T10:40:00"
}
```

### List Assets (Basic)

```bash
curl -X GET "http://localhost:8000/api/assets?limit=10&offset=0"
```

### List Assets with Filters

**By asset type and status:**
```bash
curl -X GET "http://localhost:8000/api/assets?asset_type=laptop&status=activo&limit=20"
```

**By location:**
```bash
curl -X GET "http://localhost:8000/api/assets?location_id=1"
```

**By assigned user:**
```bash
curl -X GET "http://localhost:8000/api/assets?assigned_user_id=1"
```

**By brand:**
```bash
curl -X GET "http://localhost:8000/api/assets?brand=Lenovo"
```

**By vendor:**
```bash
curl -X GET "http://localhost:8000/api/assets?vendor=Lenovo"
```

**By cost center:**
```bash
curl -X GET "http://localhost:8000/api/assets?cost_center=IT001"
```

**By purchase date range:**
```bash
curl -X GET "http://localhost:8000/api/assets?purchase_date_from=2024-01-01&purchase_date_to=2024-12-31"
```

**With ordering:**
```bash
curl -X GET "http://localhost:8000/api/assets?order_by=purchase_date&order_direction=asc"
```

**Multiple filters combined:**
```bash
curl -X GET "http://localhost:8000/api/assets?asset_type=laptop&status=activo&location_id=1&order_by=brand&limit=20"
```

### Search Assets

```bash
# Search by asset tag
curl -X GET "http://localhost:8000/api/assets/search/query?q=100001"

# Search by serial number
curl -X GET "http://localhost:8000/api/assets/search/query?q=PF2CZR5H"

# Search by internal ID
curl -X GET "http://localhost:8000/api/assets/search/query?q=LAP-2024"

# Search by assigned user name
curl -X GET "http://localhost:8000/api/assets/search/query?q=Juan"
```

### Get Asset

```bash
curl -X GET http://localhost:8000/api/assets/1
```

### Update Asset

```bash
curl -X PUT http://localhost:8000/api/assets/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "en_reparacion",
    "assigned_user_id": 2
  }'
```

### Assign Asset to User

```bash
curl -X PATCH "http://localhost:8000/api/assets/1/assign?user_id=2"
```

Unassign asset:
```bash
curl -X PATCH "http://localhost:8000/api/assets/1/assign?user_id=null"
```

### Change Asset Status

```bash
curl -X PATCH "http://localhost:8000/api/assets/1/status?status=en_reparacion"
```

Available statuses: `activo`, `en_reparacion`, `en_inventario`, `baja`

### Export Assets to CSV

**All assets:**
```bash
curl -X GET http://localhost:8000/api/assets/export/csv \
  -o assets.csv
```

**With filters:**
```bash
curl -X GET "http://localhost:8000/api/assets/export/csv?asset_type=laptop&status=activo" \
  -o laptop_activos.csv

curl -X GET "http://localhost:8000/api/assets/export/csv?location_id=1&cost_center=IT001" \
  -o it001_location1.csv

curl -X GET "http://localhost:8000/api/assets/export/csv?purchase_date_from=2024-01-01&purchase_date_to=2024-12-31" \
  -o assets_2024.csv
```

### Export Assets to XLSX

**All assets:**
```bash
curl -X GET http://localhost:8000/api/assets/export/xlsx \
  -o assets.xlsx
```

**With filters:**
```bash
curl -X GET "http://localhost:8000/api/assets/export/xlsx?brand=Lenovo&vendor=Lenovo" \
  -o lenovo_assets.xlsx
```

### Delete Asset

```bash
curl -X DELETE http://localhost:8000/api/assets/1
```

---

## AUDIT LOG (Auditoría)

### List All Audit Logs

```bash
curl -X GET "http://localhost:8000/api/audit-log?limit=20&offset=0"
```

### Get Audit Log Entry

```bash
curl -X GET http://localhost:8000/api/audit-log/1
```

### Filter Audit Logs

**By entity type and action:**
```bash
curl -X GET "http://localhost:8000/api/audit-log?entity_type=Asset&action=create"
```

**By actor user:**
```bash
curl -X GET "http://localhost:8000/api/audit-log?actor_user_id=1"
```

**By date range:**
```bash
curl -X GET "http://localhost:8000/api/audit-log?start_date=2024-01-01T00:00:00&end_date=2024-01-31T23:59:59"
```

**Combined filters:**
```bash
curl -X GET "http://localhost:8000/api/audit-log?entity_type=Asset&entity_id=1&action=update&limit=20"
```

### Get Entity Audit Log

**All changes for a specific asset:**
```bash
curl -X GET "http://localhost:8000/api/audit-log/entity/Asset/1"
```

**All changes for a specific location:**
```bash
curl -X GET "http://localhost:8000/api/audit-log/entity/Location/1"
```

**All changes for a specific user:**
```bash
curl -X GET "http://localhost:8000/api/audit-log/entity/User/1"
```

---

## Error Responses

### 400 Bad Request (Validation Error)

```json
{
  "error": "Validation Error",
  "detail": [
    {
      "type": "value_error",
      "loc": ["body", "brand"],
      "msg": "ensure this value has at least 1 characters",
      "input": ""
    }
  ],
  "status_code": 422
}
```

### 404 Not Found

```json
{
  "detail": "Asset 999 not found"
}
```

### 500 Internal Server Error

```json
{
  "error": "Internal Server Error",
  "detail": "An unexpected error occurred",
  "status_code": 500
}
```

---

## Python Example (requests library)

```python
import requests
import json

BASE_URL = "http://localhost:8000/api"

# Create location
location_data = {
    "building": "Building A",
    "floor": "2",
    "area": "IT Department"
}
response = requests.post(f"{BASE_URL}/locations", json=location_data)
location = response.json()
location_id = location["id"]

# Create user
user_data = {
    "first_name": "Juan",
    "last_name": "Pérez",
    "email": "juan@company.com",
    "department": "IT",
    "cost_center": "IT001"
}
response = requests.post(f"{BASE_URL}/users", json=user_data)
user = response.json()
user_id = user["id"]

# Create asset
asset_data = {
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
    "location_id": location_id,
    "assigned_user_id": user_id,
    "cost_center": "IT001",
    "asset_tag": "100001",
    "vendor": "Lenovo",
    "acquisition_cost": 1200.00,
    "owner": "IT Department"
}
response = requests.post(f"{BASE_URL}/assets", json=asset_data)
asset = response.json()

# List assets with filters
params = {"asset_type": "laptop", "status": "activo", "limit": 10}
response = requests.get(f"{BASE_URL}/assets", params=params)
assets = response.json()

# Export to CSV
response = requests.get(f"{BASE_URL}/assets/export/csv")
with open("assets.csv", "w") as f:
    f.write(response.text)

# Get audit log
params = {"entity_type": "Asset", "entity_id": asset["id"]}
response = requests.get(f"{BASE_URL}/audit-log", params=params)
logs = response.json()

print(json.dumps(logs, indent=2))
```

---

## Postman Collection

Import the following JSON into Postman as a collection:

[See `docs/postman_collection.json`]

---

**Last Updated:** 2024-01-15
