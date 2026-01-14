"""Initialize RBAC roles and permissions."""

import sys
sys.path.insert(0, '/app')

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.config import settings
from app.models.role import Role, Permission
from app.models.area import Area  # Import to ensure model is registered
from app.models.asset import Asset  # Import to ensure model is registered
from app.models.user import User  # Import to ensure model is registered
from app.db.base import Base


def init_permissions_and_roles():
    """Initialize default permissions and roles."""

    # Create engine and session
    engine = create_engine(settings.DATABASE_URL)
    SessionLocal = sessionmaker(bind=engine)
    session = SessionLocal()

    try:
        # Create tables if they don't exist
        Base.metadata.create_all(bind=engine)

        # Check if permissions already exist
        existing_permissions = session.query(Permission).count()
        if existing_permissions > 0:
            print("Permissions already initialized. Skipping...")
            return

        print("Initializing permissions and roles...")

        # Define all permissions
        permissions_data = [
            # Assets
            ("assets:create", "Create new assets", "assets", "create"),
            ("assets:read", "View assets", "assets", "read"),
            ("assets:update", "Update assets", "assets", "update"),
            ("assets:delete", "Delete assets", "assets", "delete"),
            ("assets:assign", "Assign assets to users", "assets", "assign"),
            ("assets:export", "Export assets", "assets", "export"),

            # Locations
            ("locations:create", "Create locations", "locations", "create"),
            ("locations:read", "View locations", "locations", "read"),
            ("locations:update", "Update locations", "locations", "update"),
            ("locations:delete", "Delete locations", "locations", "delete"),

            # Users
            ("users:create", "Create users", "users", "create"),
            ("users:read", "View users", "users", "read"),
            ("users:update", "Update users", "users", "update"),
            ("users:delete", "Delete users", "users", "delete"),

            # Areas
            ("areas:create", "Create areas", "areas", "create"),
            ("areas:read", "View areas", "areas", "read"),
            ("areas:update", "Update areas", "areas", "update"),
            ("areas:delete", "Delete areas", "areas", "delete"),

            # Roles & Permissions
            ("roles:manage", "Manage roles and permissions", "roles", "manage"),
            ("roles:view", "View roles and permissions", "roles", "view"),

            # Reports & Analytics
            ("reports:view", "View reports and dashboards", "reports", "view"),
            ("reports:export", "Export reports", "reports", "export"),

            # Audit Log
            ("audit:view", "View audit logs", "audit", "view"),
        ]

        permissions = []
        for name, description, resource, action in permissions_data:
            permission = Permission(
                name=name,
                description=description,
                resource=resource,
                action=action
            )
            session.add(permission)
            permissions.append(permission)

        session.flush()
        print(f"Created {len(permissions)} permissions")

        # Define roles and their permissions
        admin_role = Role(
            name="admin",
            description="Administrator with full access",
            is_active=True
        )
        admin_role.permissions = permissions  # All permissions
        session.add(admin_role)

        # Manager role - can create and view, but not delete critical items
        manager_permissions = [p for p in permissions if p.action in ["create", "read", "update", "view"]]
        manager_role = Role(
            name="manager",
            description="Manager role - create, read, update but limited delete",
            is_active=True
        )
        manager_role.permissions = manager_permissions
        session.add(manager_role)

        # Viewer role - read-only access
        viewer_permissions = [p for p in permissions if p.action in ["read", "view"]]
        viewer_role = Role(
            name="viewer",
            description="Viewer role - read-only access",
            is_active=True
        )
        viewer_role.permissions = viewer_permissions
        session.add(viewer_role)

        # Technician role - can manage assets and handle assignments
        tech_permissions = [p for p in permissions if p.resource in ["assets", "locations", "audit"] or p.name in ["users:read", "areas:read"]]
        technician_role = Role(
            name="technician",
            description="Technician role - asset management and assignments",
            is_active=True
        )
        technician_role.permissions = tech_permissions
        session.add(technician_role)

        session.commit()

        print("\nInitialization completed!")
        print(f"  - Permissions: {len(permissions)}")
        print(f"  - Roles: 4 (Admin, Manager, Viewer, Technician)")
        print("\nDefault Roles:")
        print("  - admin: Full access to all features")
        print("  - manager: Create, read, and update features")
        print("  - viewer: Read-only access")
        print("  - technician: Asset management and assignments")

    except Exception as e:
        print(f"Error initializing permissions and roles: {e}")
        session.rollback()
        raise
    finally:
        session.close()


if __name__ == "__main__":
    init_permissions_and_roles()
