"""Base repository class."""

from typing import TypeVar, Generic, List, Optional
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.db.base import Base

T = TypeVar('T', bound=Base)


class BaseRepository(Generic[T]):
    """Base repository for common CRUD operations."""

    def __init__(self, model: type[T], db: Session):
        self.model = model
        self.db = db

    def create(self, obj_in: dict) -> T:
        """Create a new entity."""
        db_obj = self.model(**obj_in)
        self.db.add(db_obj)
        self.db.flush()
        return db_obj

    def get_by_id(self, id: int) -> Optional[T]:
        """Get entity by ID."""
        return self.db.query(self.model).filter(self.model.id == id).first()

    def get_all(self, limit: int = 100, offset: int = 0) -> tuple[List[T], int]:
        """Get all entities with pagination."""
        query = self.db.query(self.model)
        total = query.count()
        entities = query.limit(limit).offset(offset).all()
        return entities, total

    def update(self, id: int, obj_in: dict) -> Optional[T]:
        """Update an entity."""
        obj = self.get_by_id(id)
        if obj:
            for key, value in obj_in.items():
                setattr(obj, key, value)
            self.db.flush()
        return obj

    def delete(self, id: int) -> bool:
        """Delete an entity."""
        obj = self.get_by_id(id)
        if obj:
            self.db.delete(obj)
            self.db.flush()
            return True
        return False

    def commit(self):
        """Commit changes to database."""
        self.db.commit()

    def rollback(self):
        """Rollback changes."""
        self.db.rollback()
