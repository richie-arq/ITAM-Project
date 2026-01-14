"""Repository for Role and Permission models."""

from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from app.models.role import Role, Permission
from app.repositories.base import BaseRepository


class RoleRepository(BaseRepository[Role]):
    """Repository for role database operations."""

    def __init__(self, session: Session):
        super().__init__(Role, session)

    def get_by_name(self, name: str) -> Role:
        """Get role by name."""
        return self.session.query(Role).filter(Role.name == name).first()

    def list_active(self, limit: int = 100, offset: int = 0) -> tuple[list[Role], int]:
        """List all active roles."""
        query = self.session.query(Role).filter(Role.is_active == True).order_by(Role.name)
        total = query.count()
        roles = query.limit(limit).offset(offset).all()
        return roles, total

    def get_with_permissions(self, role_id: int) -> Role:
        """Get role with all its permissions."""
        return self.session.query(Role).filter(Role.id == role_id).first()

    def add_permission_to_role(self, role_id: int, permission_id: int):
        """Add permission to role."""
        role = self.get(role_id)
        permission = self.session.query(Permission).filter(Permission.id == permission_id).first()
        if role and permission and permission not in role.permissions:
            role.permissions.append(permission)
            self.session.commit()

    def remove_permission_from_role(self, role_id: int, permission_id: int):
        """Remove permission from role."""
        role = self.get(role_id)
        permission = self.session.query(Permission).filter(Permission.id == permission_id).first()
        if role and permission and permission in role.permissions:
            role.permissions.remove(permission)
            self.session.commit()

    def update_role_permissions(self, role_id: int, permission_ids: list[int]):
        """Update all permissions for a role."""
        role = self.get(role_id)
        if not role:
            return False

        permissions = self.session.query(Permission).filter(Permission.id.in_(permission_ids)).all()
        role.permissions = permissions
        self.session.commit()
        return True


class PermissionRepository(BaseRepository[Permission]):
    """Repository for permission database operations."""

    def __init__(self, session: Session):
        super().__init__(Permission, session)

    def get_by_name(self, name: str) -> Permission:
        """Get permission by name."""
        return self.session.query(Permission).filter(Permission.name == name).first()

    def get_by_resource_action(self, resource: str, action: str) -> Permission:
        """Get permission by resource and action."""
        return self.session.query(Permission).filter(
            and_(Permission.resource == resource, Permission.action == action)
        ).first()

    def list_by_resource(self, resource: str) -> list[Permission]:
        """List all permissions for a resource."""
        return self.session.query(Permission).filter(Permission.resource == resource).all()

    def list_all_sorted(self, limit: int = 100, offset: int = 0) -> tuple[list[Permission], int]:
        """List all permissions with pagination."""
        query = self.session.query(Permission).order_by(Permission.resource, Permission.action)
        total = query.count()
        permissions = query.limit(limit).offset(offset).all()
        return permissions, total
