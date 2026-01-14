"""Location service - Business logic."""

import logging
from typing import List, Optional
from sqlalchemy.orm import Session

from app.models.location import Location
from app.repositories.location import LocationRepository
from app.repositories.audit_log import AuditLogRepository
from app.schemas.location import LocationCreate, LocationUpdate

logger = logging.getLogger(__name__)


class LocationService:
    """Service for location management."""

    def __init__(self, db: Session):
        self.db = db
        self.repo = LocationRepository(db)
        self.audit_repo = AuditLogRepository(db)

    def create_location(self, location_in: LocationCreate, actor_user_id: Optional[int] = None) -> Location:
        """Create a new location."""
        location_data = location_in.model_dump()
        location = self.repo.create(location_data)
        self.repo.commit()

        # Log the creation
        self.audit_repo.create_log(
            actor_user_id=actor_user_id,
            entity_type="Location",
            entity_id=location.id,
            action="create",
            after=location_data,
        )
        self.audit_repo.commit()

        logger.info(f"Location created: {location.id} at {location.building} - {location.floor}")
        return location

    def get_location(self, location_id: int) -> Optional[Location]:
        """Get location by ID."""
        return self.repo.get_by_id(location_id)

    def list_locations(self, limit: int = 20, offset: int = 0) -> tuple[List[Location], int]:
        """List all locations."""
        return self.repo.get_all(limit=limit, offset=offset)

    def search_locations(self, query: str) -> List[Location]:
        """Search locations."""
        return self.repo.search(query)

    def update_location(
        self,
        location_id: int,
        location_in: LocationUpdate,
        actor_user_id: Optional[int] = None
    ) -> Optional[Location]:
        """Update a location."""
        location = self.repo.get_by_id(location_id)
        if not location:
            return None

        # Get before state
        before_data = {
            "id": location.id,
            "building": location.building,
            "floor": location.floor,
            "area": location.area,
            "description": location.description,
        }

        # Update only provided fields
        update_data = location_in.model_dump(exclude_unset=True)
        updated_location = self.repo.update(location_id, update_data)
        self.repo.commit()

        # Log the update
        after_data = {
            "id": updated_location.id,
            "building": updated_location.building,
            "floor": updated_location.floor,
            "area": updated_location.area,
            "description": updated_location.description,
        }

        self.audit_repo.create_log(
            actor_user_id=actor_user_id,
            entity_type="Location",
            entity_id=location_id,
            action="update",
            before=before_data,
            after=after_data,
        )
        self.audit_repo.commit()

        logger.info(f"Location updated: {location_id}")
        return updated_location

    def delete_location(self, location_id: int, actor_user_id: Optional[int] = None) -> bool:
        """Delete a location."""
        location = self.repo.get_by_id(location_id)
        if not location:
            return False

        # Get complete before state for audit with all location data
        before_data = {
            "id": location.id,
            "building": location.building,
            "floor": location.floor,
            "area": location.area,
            "description": location.description,
            "created_at": location.created_at.isoformat() if location.created_at else None,
            "updated_at": location.updated_at.isoformat() if location.updated_at else None,
        }

        result = self.repo.delete(location_id)
        self.repo.commit()

        if result:
            self.audit_repo.create_log(
                actor_user_id=actor_user_id,
                entity_type="Location",
                entity_id=location_id,
                action="delete",
                before=before_data,
            )
            self.audit_repo.commit()
            logger.info(f"Location deleted: {location_id}")

        return result
