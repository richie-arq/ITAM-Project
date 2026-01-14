"""Create a user for testing."""

import sys
sys.path.insert(0, '/app')

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.config import settings
from app.models.user import User
from app.models.role import Role
from app.db.base import Base


def create_user():
    """Create a test user."""

    # Create engine and session
    engine = create_engine(settings.DATABASE_URL)
    SessionLocal = sessionmaker(bind=engine)
    session = SessionLocal()

    try:
        # Create tables if they don't exist
        Base.metadata.create_all(bind=engine)

        # Check if user already exists
        existing_user = session.query(User).filter_by(email='admin@example.com').first()
        if existing_user:
            print(f"Usuario ya existe: {existing_user.email}")
            print(f"ID: {existing_user.id}")
            print(f"Nombre: {existing_user.first_name} {existing_user.last_name}")
            print(f"Rol: {existing_user.role_id}")
            return

        # Get admin role
        admin_role = session.query(Role).filter_by(name='admin').first()
        if not admin_role:
            print("Error: Rol 'admin' no encontrado. Asegúrate de ejecutar init_rbac_data.py primero.")
            return

        # Create new user
        user = User(
            first_name='Admin',
            last_name='User',
            email='admin@example.com',
            department='IT',
            cost_center='CC-001',
            role_id=admin_role.id
        )
        session.add(user)
        session.commit()

        print("Usuario creado exitosamente!")
        print(f"Email: admin@example.com")
        print(f"Nombre: Admin User")
        print(f"Rol: Admin")
        print(f"ID: {user.id}")

    except Exception as e:
        print(f"Error creando usuario: {e}")
        session.rollback()
        raise
    finally:
        session.close()


if __name__ == "__main__":
    create_user()
