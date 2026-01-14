"""User repository."""

from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_

from app.models.user import User
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    """Repository for User entity."""

    def __init__(self, db: Session):
        super().__init__(User, db)

    def get_by_email(self, email: str) -> Optional[User]:
        """Get user by email."""
        return self.db.query(self.model).filter(self.model.email == email).first()

    def get_by_department(self, department: str) -> List[User]:
        """Get users by department."""
        return self.db.query(self.model).filter(self.model.department == department).all()

    def get_by_cost_center(self, cost_center: str) -> List[User]:
        """Get users by cost center."""
        return self.db.query(self.model).filter(self.model.cost_center == cost_center).all()

    def search(self, query: str) -> List[User]:
        """Search users by name or email."""
        search_pattern = f"%{query}%"
        return self.db.query(self.model).filter(
            or_(
                self.model.first_name.ilike(search_pattern),
                self.model.last_name.ilike(search_pattern),
                self.model.email.ilike(search_pattern)
            )
        ).all()

    def get_with_assets_count(self, limit: int = 100, offset: int = 0) -> tuple[List[dict], int]:
        """Get users with assigned assets count."""
        from sqlalchemy import func
        from app.models.asset import Asset

        query = self.db.query(
            self.model,
            func.count(Asset.id).label('assigned_assets_count')
        ).outerjoin(Asset).group_by(self.model.id)

        total = self.db.query(self.model).count()
        users = query.limit(limit).offset(offset).all()

        return users, total
