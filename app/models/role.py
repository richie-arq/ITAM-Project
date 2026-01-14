"""Role-based access control (RBAC) models."""

from sqlalchemy import Column, Integer, String, Text, DateTime, Table, ForeignKey, Boolean, Index
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base import Base

# Association table for Role-Permission many-to-many relationship
role_permissions = Table(
    'role_permissions',
    Base.metadata,
    Column('role_id', Integer, ForeignKey('roles.id', ondelete='CASCADE'), primary_key=True),
    Column('permission_id', Integer, ForeignKey('permissions.id', ondelete='CASCADE'), primary_key=True),
    Index('idx_role_permissions', 'role_id', 'permission_id')
)


class Role(Base):
    """
    User roles for role-based access control (RBAC).

    Each role has a set of permissions that determine what actions
    a user can perform in the system.
    """
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False, index=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    permissions = relationship("Permission", secondary=role_permissions, back_populates="roles")
    users = relationship("User", back_populates="role")

    def __repr__(self):
        return f"<Role(id={self.id}, name='{self.name}')>"


class Permission(Base):
    """
    Permissions that can be assigned to roles.

    Permissions follow the pattern: resource:action
    e.g., 'assets:create', 'assets:read', 'assets:update', 'assets:delete'
         'users:create', 'areas:manage', 'reports:view'
    """
    __tablename__ = "permissions"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)  # e.g., 'assets:create'
    description = Column(Text, nullable=True)
    resource = Column(String(50), nullable=False, index=True)  # e.g., 'assets', 'users', 'areas'
    action = Column(String(50), nullable=False, index=True)  # e.g., 'create', 'read', 'update', 'delete'

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    roles = relationship("Role", secondary=role_permissions, back_populates="permissions")

    __table_args__ = (
        Index('idx_permission_resource_action', 'resource', 'action'),
    )

    def __repr__(self):
        return f"<Permission(id={self.id}, name='{self.name}')>"
