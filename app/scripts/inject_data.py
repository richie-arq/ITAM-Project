"""Script to inject test data into the database."""

import sys
from datetime import datetime, timedelta
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Add parent directory to path
sys.path.insert(0, '/app')

from app.config import settings
from app.models.user import User
from app.models.location import Location
from app.models.area import Area  # Import Area to register it
from app.models.asset import Asset, AssetStatus, AssetType
from app.models.audit_log import AuditLog, AuditAction, get_mexico_time
from app.models.role import Role, Permission  # Import Role and Permission
from app.db.base import Base


def create_test_data():
    """Create test data for the application."""

    # Create engine and session
    engine = create_engine(settings.DATABASE_URL)
    SessionLocal = sessionmaker(bind=engine)
    session = SessionLocal()

    try:
        # Create tables
        Base.metadata.create_all(bind=engine)

        # Check if data already exists
        if session.query(User).count() > 0:
            print("Data already exists. Skipping injection.")
            return

        print("Creating test data...")

        # Create Users
        users = [
            User(
                first_name="Juan",
                last_name="García",
                email="juan.garcia@example.com",
                department="IT",
                cost_center="CC-001"
            ),
            User(
                first_name="María",
                last_name="López",
                email="maria.lopez@example.com",
                department="Finance",
                cost_center="CC-002"
            ),
            User(
                first_name="Carlos",
                last_name="Rodríguez",
                email="carlos.rodriguez@example.com",
                department="Operations",
                cost_center="CC-003"
            ),
        ]
        session.add_all(users)
        session.commit()
        print(f"Created {len(users)} users")

        # Create Locations
        locations = [
            Location(
                building="Building A",
                floor="1",
                area="IT Department"
            ),
            Location(
                building="Building A",
                floor="2",
                area="Finance Department"
            ),
            Location(
                building="Building B",
                floor="1",
                area="Operations"
            ),
            Location(
                building="Building B",
                floor="2",
                area="Conference Room"
            ),
        ]
        session.add_all(locations)
        session.commit()
        print(f"Created {len(locations)} locations")

        # Create Assets
        assets = [
            Asset(
                internal_id="ASSET-001",
                asset_type="laptop",
                brand="Dell",
                model="XPS 13",
                serial_number="SN-001-DELL",
                acquisition_date=datetime.now().date().isoformat(),
                acquisition_cost=1200.00,
                status="activo",
                location_id=locations[0].id,
                assigned_user_id=users[0].id,
                description="Laptop for development"
            ),
            Asset(
                internal_id="ASSET-002",
                asset_type="laptop",
                brand="Apple",
                model="MacBook Pro",
                serial_number="SN-002-APPLE",
                acquisition_date=datetime.now().date().isoformat(),
                acquisition_cost=2000.00,
                status="activo",
                location_id=locations[0].id,
                assigned_user_id=users[1].id,
                description="MacBook for design"
            ),
            Asset(
                internal_id="ASSET-003",
                asset_type="desktop",
                brand="HP",
                model="EliteDesk 800",
                serial_number="SN-003-HP",
                acquisition_date=datetime.now().date().isoformat(),
                acquisition_cost=800.00,
                status="activo",
                location_id=locations[1].id,
                assigned_user_id=users[2].id,
                description="Desktop workstation"
            ),
            Asset(
                internal_id="ASSET-004",
                asset_type="monitor",
                brand="Dell",
                model="U2720Q",
                serial_number="SN-004-DELL",
                acquisition_date=datetime.now().date().isoformat(),
                acquisition_cost=400.00,
                status="activo",
                location_id=locations[0].id,
                description="4K Monitor"
            ),
            Asset(
                internal_id="ASSET-005",
                asset_type="printer",
                brand="HP",
                model="LaserJet Pro",
                serial_number="SN-005-HP",
                acquisition_date=datetime.now().date().isoformat(),
                acquisition_cost=300.00,
                status="en_inventario",
                location_id=locations[2].id,
                description="Network printer"
            ),
        ]
        session.add_all(assets)
        session.commit()
        print(f"Created {len(assets)} assets")

        # Create Audit Logs with associated actions
        base_time = get_mexico_time() - timedelta(days=10)
        audit_logs = [
            AuditLog(
                actor_user_id=users[0].id,
                entity_type="User",
                entity_id=users[0].id,
                action="create",
                timestamp=base_time,
                after={
                    "first_name": "Juan",
                    "last_name": "García",
                    "email": "juan.garcia@example.com",
                    "department": "IT"
                }
            ),
            AuditLog(
                actor_user_id=users[0].id,
                entity_type="Asset",
                entity_id=assets[0].id,
                action="create",
                timestamp=base_time + timedelta(hours=1),
                after={
                    "internal_id": "ASSET-001",
                    "brand": "Dell",
                    "model": "XPS 13",
                    "serial_number": "SN-001-DELL",
                    "status": "activo"
                }
            ),
            AuditLog(
                actor_user_id=users[0].id,
                entity_type="Asset",
                entity_id=assets[0].id,
                action="update",
                timestamp=base_time + timedelta(hours=2),
                before={"assigned_user_id": None},
                after={"assigned_user_id": users[0].id},
                details="Assigned to Juan García"
            ),
            AuditLog(
                actor_user_id=users[1].id,
                entity_type="Asset",
                entity_id=assets[1].id,
                action="create",
                timestamp=base_time + timedelta(hours=3),
                after={
                    "internal_id": "ASSET-002",
                    "brand": "Apple",
                    "model": "MacBook Pro",
                    "serial_number": "SN-002-APPLE"
                }
            ),
            AuditLog(
                actor_user_id=users[0].id,
                entity_type="Location",
                entity_id=locations[0].id,
                action="create",
                timestamp=base_time + timedelta(hours=4),
                after={
                    "building": "Building A",
                    "floor": "1",
                    "area": "IT Department"
                }
            ),
        ]
        session.add_all(audit_logs)
        session.commit()
        print(f"Created {len(audit_logs)} audit logs")

        print("\nTest data injection completed successfully!")
        print(f"  - Users: {len(users)}")
        print(f"  - Locations: {len(locations)}")
        print(f"  - Assets: {len(assets)}")
        print(f"  - Audit Logs: {len(audit_logs)}")

    except Exception as e:
        print(f"Error creating test data: {e}")
        session.rollback()
        raise
    finally:
        session.close()


if __name__ == "__main__":
    create_test_data()
