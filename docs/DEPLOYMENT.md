# Deployment Guide - IT Asset Management System

Complete guide for deploying the IT Asset Management System to production.

## Pre-Deployment Checklist

- [ ] Code reviewed and tested
- [ ] Environment variables configured
- [ ] Database backups enabled
- [ ] Monitoring setup complete
- [ ] SSL/TLS certificates prepared
- [ ] Firewall rules configured
- [ ] Resource capacity verified

## Production Environment Variables

Create a `.env.production` file with these settings:

```bash
# Database - Use strong password
POSTGRES_USER=asset_prod_user
POSTGRES_PASSWORD=STRONG_RANDOM_PASSWORD_HERE
POSTGRES_DB=asset_management_prod
POSTGRES_PORT=5432

# Application
APP_ENV=production
LOG_LEVEL=WARNING
SECRET_KEY=YOUR_SECRET_KEY_STRONG_RANDOM_HERE

# API
API_PORT=8000

# Optional: Backup
BACKUP_SCHEDULE=0 2 * * *  # Daily at 2 AM
```

## Docker Deployment

### 1. Build Production Image

```bash
docker build -t asset-management:1.0.0 .
```

### 2. Tag for Registry

```bash
docker tag asset-management:1.0.0 your-registry/asset-management:1.0.0
docker push your-registry/asset-management:1.0.0
```

### 3. Production docker-compose.yml

```yaml
version: '3.9'

services:
  postgres:
    image: postgres:15-alpine
    container_name: asset_db_prod
    restart: always
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - asset_network

  backend:
    image: your-registry/asset-management:1.0.0
    container_name: asset_api_prod
    restart: always
    depends_on:
      postgres:
        condition: service_healthy
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}
      APP_ENV: production
      LOG_LEVEL: WARNING
      SECRET_KEY: ${SECRET_KEY}
    ports:
      - "8000:8000"
    volumes:
      - ./logs:/app/logs
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
    networks:
      - asset_network

  nginx:
    image: nginx:alpine
    container_name: asset_nginx_prod
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - ./logs/nginx:/var/log/nginx
    depends_on:
      - backend
    networks:
      - asset_network

volumes:
  postgres_data:
    driver: local

networks:
  asset_network:
    driver: bridge
```

### 4. Nginx Configuration

Create `nginx/nginx.conf`:

```nginx
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;

    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 10M;

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript
               application/json application/javascript application/xml+rss
               application/rss+xml font/truetype font/opentype
               application/vnd.ms-fontobject image/svg+xml;

    upstream backend {
        server backend:8000;
    }

    server {
        listen 80;
        server_name _;
        return 301 https://$host$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name your-domain.com;

        # SSL Configuration
        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;
        ssl_prefer_server_ciphers on;

        # Security Headers
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;

        location / {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_connect_timeout 60s;
            proxy_send_timeout 60s;
            proxy_read_timeout 60s;
        }

        # Cache static responses
        location ~* ^/(docs|redoc|openapi.json)$ {
            proxy_pass http://backend;
            proxy_cache_valid 200 10m;
        }
    }
}
```

### 5. Deploy

```bash
# Copy environment file
cp .env.production .env

# Start services
docker-compose -f docker-compose.yml up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f backend
```

## Kubernetes Deployment

### 1. Create ConfigMap

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: asset-management-config
  namespace: default
data:
  APP_ENV: "production"
  LOG_LEVEL: "WARNING"
```

### 2. Create Secret

```bash
kubectl create secret generic asset-management-secret \
  --from-literal=DATABASE_URL=postgresql://user:pass@postgres:5432/asset_management_prod \
  --from-literal=SECRET_KEY=your-secret-key
```

### 3. Deployment Manifest

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: asset-management
spec:
  replicas: 3
  selector:
    matchLabels:
      app: asset-management
  template:
    metadata:
      labels:
        app: asset-management
    spec:
      containers:
      - name: backend
        image: your-registry/asset-management:1.0.0
        ports:
        - containerPort: 8000
        envFrom:
        - configMapRef:
            name: asset-management-config
        - secretRef:
            name: asset-management-secret
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: asset-management-service
spec:
  selector:
    app: asset-management
  ports:
  - protocol: TCP
    port: 8000
    targetPort: 8000
  type: LoadBalancer
```

## Database Backup Strategy

### Automated Daily Backups

Create `scripts/backup.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/asset_management_$DATE.sql"

docker exec asset_db_prod pg_dump \
  -U $POSTGRES_USER \
  $POSTGRES_DB > $BACKUP_FILE

gzip $BACKUP_FILE

# Keep only last 30 days
find $BACKUP_DIR -name "asset_management_*.sql.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_FILE.gz"
```

Schedule with cron:
```bash
0 2 * * * /path/to/scripts/backup.sh
```

### Restore Backup

```bash
# Decompress backup
gunzip asset_management_20240115_020000.sql.gz

# Restore
docker exec -i asset_db_prod psql -U $POSTGRES_USER -d $POSTGRES_DB < asset_management_20240115_020000.sql
```

## Monitoring and Logging

### Log Aggregation (ELK Stack)

```yaml
# docker-compose.yml addition
elasticsearch:
  image: docker.elastic.co/elasticsearch/elasticsearch:8.0.0
  environment:
    discovery.type: single-node
    xpack.security.enabled: "false"

logstash:
  image: docker.elastic.co/logstash/logstash:8.0.0
  volumes:
    - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf:ro

kibana:
  image: docker.elastic.co/kibana/kibana:8.0.0
  ports:
    - "5601:5601"
```

### Prometheus Monitoring

Add to docker-compose.yml:

```yaml
prometheus:
  image: prom/prometheus
  volumes:
    - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
  ports:
    - "9090:9090"

grafana:
  image: grafana/grafana
  ports:
    - "3000:3000"
  environment:
    GF_SECURITY_ADMIN_PASSWORD: admin
```

## Performance Tuning

### Database Optimization

```sql
-- Enable query analyzer
CREATE INDEX CONCURRENTLY idx_assets_status_date
  ON assets(status, purchase_date DESC);

-- Vacuum and analyze
VACUUM ANALYZE;

-- Check slow queries
SELECT query, calls, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

### Application Tuning

Update `docker-compose.yml`:

```yaml
backend:
  environment:
    # Connection pool
    DB_POOL_SIZE: "20"
    DB_MAX_OVERFLOW: "40"

    # Workers (uvicorn)
    WORKERS: "4"

    # Cache
    CACHE_ENABLED: "true"
    CACHE_TTL: "300"
```

## Security Hardening

1. **Firewall Rules**
   - Allow only necessary ports (80, 443)
   - Restrict database access to backend only

2. **SSL/TLS**
   - Use valid certificates (not self-signed)
   - Enable HSTS header

3. **Secrets Management**
   - Use HashiCorp Vault or AWS Secrets Manager
   - Rotate secrets regularly

4. **Access Control**
   - Use VPN for admin access
   - Enable audit logging
   - Implement rate limiting

## Health Checks and Alerts

### Endpoint Monitoring

```bash
curl -f http://localhost:8000/health || alert "API Down"
```

### Database Connection Pool

```python
# Check in monitoring script
import psycopg2

conn = psycopg2.connect(
    dbname=os.getenv("POSTGRES_DB"),
    user=os.getenv("POSTGRES_USER"),
    password=os.getenv("POSTGRES_PASSWORD"),
    host="localhost"
)
print("Database connection OK")
```

## Scaling Strategies

### Horizontal Scaling

Use Docker Swarm or Kubernetes with multiple replicas:

```bash
docker service create \
  --name asset-management \
  --replicas 3 \
  your-registry/asset-management:1.0.0
```

### Load Balancing

Configure Nginx or HAProxy to distribute traffic:

```nginx
upstream backend {
    server backend1:8000;
    server backend2:8000;
    server backend3:8000;
}
```

## Rollback Procedure

```bash
# Stop current version
docker-compose down

# Update image reference
# docker-compose.yml -> your-registry/asset-management:1.0.0-rollback

# Restart with previous version
docker-compose up -d

# Verify
curl http://localhost:8000/health
```

## Troubleshooting

### High Memory Usage

```bash
# Check container stats
docker stats asset_management_api

# Reduce pool size
# Update DB_POOL_SIZE in environment
```

### Slow Queries

```bash
# Check slow query log
docker exec asset_db_prod psql -U $POSTGRES_USER -d $POSTGRES_DB -c \
  "SELECT query, calls, mean_time FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;"
```

### Connection Issues

```bash
# Test database connectivity
docker exec asset_management_api python -c \
  "import psycopg2; psycopg2.connect('postgresql://...')"
```

---

**Last Updated:** 2024-01-15
