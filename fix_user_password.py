#!/usr/bin/env python3
"""Fix user password - create a user with proper bcrypt hash."""

import sys
sys.path.insert(0, '.')

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.config import settings
from app.models.user import User
from app.utils.auth import hash_password

# Create engine
engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
session = SessionLocal()

try:
    # Check if demo user exists
    demo_user = session.query(User).filter_by(email='demo@example.com').first()

    if demo_user:
        print(f"Usuario demo@example.com ya existe (ID: {demo_user.id})")
        # Update password
        demo_user.password_hash = hash_password('Demo123!')
        session.commit()
        print("Password actualizado correctamente!")
    else:
        # Create new demo user
        new_user = User(
            first_name='Demo',
            last_name='Usuario',
            email='demo@example.com',
            department='IT',
            password_hash=hash_password('Demo123!')
        )
        session.add(new_user)
        session.commit()
        print(f"Usuario creado exitosamente! (ID: {new_user.id})")

    print("\nCredenciales de acceso:")
    print("Email: demo@example.com")
    print("Password: Demo123!")

except Exception as e:
    print(f"Error: {e}")
    session.rollback()
finally:
    session.close()
