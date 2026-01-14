"""User service - Business logic."""

import logging
from typing import List, Optional
from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories.user import UserRepository
from app.repositories.audit_log import AuditLogRepository
from app.schemas.user import UserCreate, UserUpdate

logger = logging.getLogger(__name__)


class UserService:
    """Service for user management."""

    def __init__(self, db: Session):
        self.db = db
        self.repo = UserRepository(db)
        self.audit_repo = AuditLogRepository(db)

    def create_user(self, user_in: UserCreate, actor_user_id: Optional[int] = None) -> User:
        """Create a new user."""
        # Check if email already exists
        existing = self.repo.get_by_email(user_in.email)
        if existing:
            raise ValueError(f"User with email {user_in.email} already exists")

        user_data = user_in.model_dump()
        user = self.repo.create(user_data)
        self.repo.commit()

        # Log the creation
        self.audit_repo.create_log(
            actor_user_id=actor_user_id,
            entity_type="User",
            entity_id=user.id,
            action="create",
            after=user_data,
        )
        self.audit_repo.commit()

        logger.info(f"User created: {user.id} - {user.first_name} {user.last_name}")
        return user

    def get_user(self, user_id: int) -> Optional[User]:
        """Get user by ID."""
        return self.repo.get_by_id(user_id)

    def get_user_by_email(self, email: str) -> Optional[User]:
        """Get user by email."""
        return self.repo.get_by_email(email)

    def list_users(self, limit: int = 20, offset: int = 0) -> tuple[List[User], int]:
        """List all users."""
        return self.repo.get_all(limit=limit, offset=offset)

    def search_users(self, query: str) -> List[User]:
        """Search users."""
        return self.repo.search(query)

    def update_user(
        self,
        user_id: int,
        user_in: UserUpdate,
        actor_user_id: Optional[int] = None
    ) -> Optional[User]:
        """Update a user."""
        user = self.repo.get_by_id(user_id)
        if not user:
            return None

        # Check if new email is already in use
        if user_in.email and user_in.email != user.email:
            existing = self.repo.get_by_email(user_in.email)
            if existing:
                raise ValueError(f"User with email {user_in.email} already exists")

        # Get before state
        before_data = {
            "id": user.id,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
            "department": user.department,
            "area_id": user.area_id,
        }

        # Update only provided fields
        update_data = user_in.model_dump(exclude_unset=True)
        updated_user = self.repo.update(user_id, update_data)
        self.repo.commit()

        # Log the update
        after_data = {
            "id": updated_user.id,
            "first_name": updated_user.first_name,
            "last_name": updated_user.last_name,
            "email": updated_user.email,
            "department": updated_user.department,
            "area_id": updated_user.area_id,
        }

        self.audit_repo.create_log(
            actor_user_id=actor_user_id,
            entity_type="User",
            entity_id=user_id,
            action="update",
            before=before_data,
            after=after_data,
        )
        self.audit_repo.commit()

        logger.info(f"User updated: {user_id}")
        return updated_user

    def delete_user(self, user_id: int, actor_user_id: Optional[int] = None) -> bool:
        """Delete a user."""
        user = self.repo.get_by_id(user_id)
        if not user:
            return False

        # Get complete before state for audit with all user data
        before_data = {
            "id": user.id,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
            "department": user.department,
            "area_id": user.area_id,
            "created_at": user.created_at.isoformat() if user.created_at else None,
            "updated_at": user.updated_at.isoformat() if user.updated_at else None,
        }

        result = self.repo.delete(user_id)
        self.repo.commit()

        if result:
            self.audit_repo.create_log(
                actor_user_id=actor_user_id,
                entity_type="User",
                entity_id=user_id,
                action="delete",
                before=before_data,
            )
            self.audit_repo.commit()
            logger.info(f"User deleted: {user_id}")

        return result
