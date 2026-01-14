#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Testing Asset Management API${NC}"
echo "=================================="

# Test 1: Health check
echo -e "\n${YELLOW}1. Testing Health Endpoint${NC}"
HEALTH=$(curl -s http://localhost:8000/api/health)
if echo "$HEALTH" | grep -q "Asset Management System"; then
    echo -e "${GREEN}✓ Health check passed${NC}"
    echo "Response: $HEALTH"
else
    echo -e "${RED}✗ Health check failed${NC}"
fi

# Test 2: Create user for testing
echo -e "\n${YELLOW}2. Creating Test User${NC}"
USER_RESPONSE=$(curl -s -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "TestPassword123",
    "first_name": "Test",
    "last_name": "User",
    "department": "IT",
    "cost_center": "CC001"
  }')
echo "Response: $USER_RESPONSE"

# Test 3: Login
echo -e "\n${YELLOW}3. Testing Login${NC}"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "TestPassword123"
  }')
echo "Response: $LOGIN_RESPONSE"

# Extract token
TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
echo "Token: $TOKEN"

if [ -z "$TOKEN" ]; then
    echo -e "${RED}✗ Failed to get token${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Token obtained${NC}"

# Test 4: Get Users
echo -e "\n${YELLOW}4. Testing Get Users Endpoint${NC}"
USERS=$(curl -s -H "Authorization: Bearer $TOKEN" http://localhost:8000/api/users)
echo "Response: $USERS"
if echo "$USERS" | grep -q "total"; then
    echo -e "${GREEN}✓ Users endpoint working${NC}"
else
    echo -e "${RED}✗ Users endpoint failed${NC}"
fi

# Test 5: Create Location
echo -e "\n${YELLOW}5. Creating Test Location${NC}"
LOCATION=$(curl -s -X POST http://localhost:8000/api/locations \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "building": "Building A",
    "floor": "1",
    "area": "IT Room"
  }')
echo "Response: $LOCATION"
if echo "$LOCATION" | grep -q '"id"'; then
    LOCATION_ID=$(echo "$LOCATION" | grep -o '"id":[0-9]*' | cut -d':' -f2 | head -1)
    echo -e "${GREEN}✓ Location created with ID: $LOCATION_ID${NC}"
else
    echo -e "${RED}✗ Location creation failed${NC}"
fi

# Test 6: Get Locations
echo -e "\n${YELLOW}6. Testing Get Locations Endpoint${NC}"
LOCATIONS=$(curl -s -H "Authorization: Bearer $TOKEN" "http://localhost:8000/api/locations?limit=100")
echo "Response: $LOCATIONS"
if echo "$LOCATIONS" | grep -q '"total"'; then
    echo -e "${GREEN}✓ Locations endpoint working${NC}"
else
    echo -e "${RED}✗ Locations endpoint failed${NC}"
fi

echo -e "\n${YELLOW}=================================="
echo "Testing completed!"
echo "==================================${NC}"
