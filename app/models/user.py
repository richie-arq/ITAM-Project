"""User model."""

from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Index, ForeignKey, Table
from sqlalchemy.orm import relationship
import pytz

from app.db.base import Base

# Mexico City timezone
MEXICO_TZ = pytz.timezone('America/Mexico_City')

def get_mexico_time():
    """Get current time in Mexico City."""
    return datetime.now(MEXICO_TZ).replace(tzinfo=None)


class User(Base):
    """Internal user entity."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(100), nullable=False, index=True)
    last_name = Column(String(100), nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=True)  # Optional for backward compatibility
    department = Column(String(100), nullable=False, index=True)
    area_id = Column(Integer, ForeignKey('areas.id'), nullable=True, index=True)

    # RBAC
    role_id = Column(Integer, ForeignKey('roles.id'), nullable=True, index=True)

    created_at = Column(DateTime, default=get_mexico_time, nullable=False)
    updated_at = Column(DateTime, default=get_mexico_time, onupdate=get_mexico_time, nullable=False)

    # Relationships
    assigned_assets = relationship("Asset", back_populates="assigned_user")
    role = relationship("Role", back_populates="users")
    area = relationship("Area", back_populates="users")

    # Indexes
    __table_args__ = (
        Index("ix_user_fullname", "first_name", "last_name"),
        Index("ix_user_role_id", "role_id"),
    )

    def __repr__(self):
        return f"<User {self.id}: {self.first_name} {self.last_name}>"
