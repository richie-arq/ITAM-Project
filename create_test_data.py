#!/usr/bin/env python3
"""Script to create test data for the Asset Management system."""

import requests
import json
from datetime import datetime, timedelta

BASE_URL = "http://localhost:8000/api"

def register_user(first_name, last_name, email, password, department, cost_center):
    """Register a test user."""
    data = {
        "first_name": first_name,
        "last_name": last_name,
        "email": email,
        "password": password,
        "department": department,
        "cost_center": cost_center
    }
    response = requests.post(f"{BASE_URL}/auth/register", json=data)
    print(f"Registering user {email}: {response.status_code}")
    if response.status_code in [200, 201]:
        result = response.json()
        return result.get("user")
    elif response.status_code == 400 and "already registered" in response.text.lower():
        print(f"User {email} already exists, skipping creation")
        return {"email": email}  # Return a minimal user object so we can continue
    else:
        print(f"Error: {response.text}")
        return None

def login_user(email, password):
    """Login and get JWT token."""
    data = {"email": email, "password": password}
    response = requests.post(f"{BASE_URL}/auth/login", json=data)
    print(f"Login {email}: {response.status_code}")
    if response.status_code == 200:
        return response.json().get("access_token")
    else:
        print(f"Error: {response.text}")
        return None

def get_users_by_email(token, emails):
    """Get user IDs by email addresses."""
    headers = {"Authorization": f"Bearer {token}"}
    user_map = {}
    response = requests.get(f"{BASE_URL}/users?limit=100&offset=0", headers=headers)
    if response.status_code == 200:
        users_data = response.json()
        for user in users_data.get("data", []):
            if user.get("email") in emails:
                user_map[user["email"]] = user["id"]
    return user_map

def create_location(token, building, floor, area, description):
    """Create a test location."""
    headers = {"Authorization": f"Bearer {token}"}
    data = {
        "building": building,
        "floor": floor,
        "area": area,
        "description": description
    }
    response = requests.post(f"{BASE_URL}/locations", json=data, headers=headers)
    print(f"Creating location {building}-{floor}: {response.status_code}")
    if response.status_code in [200, 201]:
        return response.json()
    else:
        print(f"Error: {response.text}")
        return None

def create_asset(token, internal_id, asset_type, brand, model, serial_number,
                 location_id, assigned_user_id=None, status="active"):
    """Create a test asset."""
    headers = {"Authorization": f"Bearer {token}"}

    purchase_date = (datetime.now() - timedelta(days=180)).date().isoformat()
    warranty_start = (datetime.now() - timedelta(days=180)).date().isoformat()
    warranty_end = (datetime.now() + timedelta(days=365)).date().isoformat()

    data = {
        "internal_id": internal_id,
        "asset_type": asset_type,
        "brand": brand,
        "model": model,
        "serial_number": serial_number,
        "asset_tag": f"TAG-{internal_id}",
        "location_id": location_id,
        "assigned_user_id": assigned_user_id,
        "status": status,
        "purchase_date": purchase_date,
        "warranty_start": warranty_start,
        "warranty_end": warranty_end,
        "vendor": "TechVendor Inc.",
        "acquisition_cost": "999.99",
        "owner": "IT Department",
        "cost_center": "CC-001"
    }
    response = requests.post(f"{BASE_URL}/assets", json=data, headers=headers)
    print(f"Creating asset {internal_id}: {response.status_code}")
    if response.status_code in [200, 201]:
        return response.json()
    else:
        print(f"Error: {response.text}")
        return None

def main():
    """Create test data."""
    print("=" * 60)
    print("Creating Test Data for Asset Management System")
    print("=" * 60)

    # Create test users
    print("\n--- Creating Test Users ---")
    user1 = register_user("Juan", "Prueba", "juan@example.com", "Test123!", "IT", "CC-001")
    if not user1:
        print("Failed to create test user")
        return

    user2 = register_user("Maria", "Sistemas", "maria@example.com", "Test123!", "IT", "CC-001")
    user3 = register_user("Carlos", "Admin", "carlos@example.com", "Test123!", "Administration", "CC-002")

    # Login to get token
    print("\n--- Logging in ---")
    token = login_user("juan@example.com", "Test123!")
    if not token:
        print("Failed to login")
        return

    # Get user IDs
    print("\n--- Fetching user IDs ---")
    user_map = get_users_by_email(token, ["juan@example.com", "maria@example.com", "carlos@example.com"])
    user1_id = user_map.get("juan@example.com")
    user2_id = user_map.get("maria@example.com")
    user3_id = user_map.get("carlos@example.com")
    print(f"User IDs: juan={user1_id}, maria={user2_id}, carlos={user3_id}")

    # Create test locations
    print("\n--- Creating Test Locations ---")
    loc1 = create_location(token, "Building A", "Floor 1", "IT Room", "Main IT Infrastructure Room")
    loc2 = create_location(token, "Building A", "Floor 2", "Office 2A", "Administrative Office")
    loc3 = create_location(token, "Building B", "Floor 1", "Warehouse", "Equipment Storage")

    if not loc1 or not loc2 or not loc3:
        print("Failed to create locations")
        return

    # Create test assets
    print("\n--- Creating Test Assets ---")
    # Status values: activo, en_reparacion, en_inventario, baja
    # Asset types: desktop, laptop, servidor, switch, router, firewall, ap, printer, celular, tablet, monitor, periferico
    assets = [
        ("LAPTOP-001", "laptop", "Dell", "OptiPlex 7090", "SN-2023-001", loc1["id"], user1_id, "activo"),
        ("LAPTOP-002", "laptop", "HP", "EliteBook 850", "SN-2023-002", loc1["id"], user2_id, "activo"),
        ("DESKTOP-001", "desktop", "Dell", "OptiPlex 5090", "SN-2023-003", loc1["id"], None, "en_inventario"),
        ("MONITOR-001", "monitor", "LG", "27UK850", "SN-2023-004", loc2["id"], user3_id, "activo"),
        ("PRINTER-001", "printer", "HP", "LaserJet Pro", "SN-2023-005", loc3["id"], None, "activo"),
        ("PERIPH-001", "periferico", "Logitech", "MX Keys", "SN-2023-006", loc1["id"], user1_id, "activo"),
        ("PERIPH-002", "periferico", "Logitech", "MX Master 3S", "SN-2023-007", loc1["id"], user1_id, "activo"),
        ("MONITOR-002", "monitor", "Dell", "U2720Q", "SN-2023-008", loc2["id"], user2_id, "en_reparacion"),
    ]

    for asset_data in assets:
        create_asset(token, *asset_data)

    print("\n" + "=" * 60)
    print("Test Data Creation Complete!")
    print("=" * 60)
    print("\n--- Login Credentials ---")
    print("Email: juan@example.com")
    print("Password: Test123!")
    print("\nAdditional Test Accounts:")
    print("Email: maria@example.com")
    print("Password: Test123!")
    print("\nEmail: carlos@example.com")
    print("Password: Test123!")
    print("=" * 60)

if __name__ == "__main__":
    main()
