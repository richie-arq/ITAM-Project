"""Location repository."""

from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_

from app.models.location import Location
from app.repositories.base import BaseRepository


class LocationRepository(BaseRepository[Location]):
    """Repository for Location entity."""

    def __init__(self, db: Session):
        super().__init__(Location, db)

    def get_by_area(self, area: str) -> List[Location]:
        """Get locations by area."""
        return self.db.query(self.model).filter(self.model.area == area).all()

    def get_by_building(self, building: str) -> List[Location]:
        """Get locations by building."""
        return self.db.query(self.model).filter(self.model.building == building).all()

    def search(self, query: str) -> List[Location]:
        """Search locations by building, floor, or area."""
        search_pattern = f"%{query}%"
        return self.db.query(self.model).filter(
            or_(
                self.model.building.ilike(search_pattern),
                self.model.floor.ilike(search_pattern),
                self.model.area.ilike(search_pattern),
                self.model.description.ilike(search_pattern)
            )
        ).all()

    def get_with_assets_count(self, limit: int = 100, offset: int = 0) -> tuple[List[dict], int]:
        """Get locations with asset count."""
        from sqlalchemy import func
        from app.models.asset import Asset

        query = self.db.query(
            self.model,
            func.count(Asset.id).label('assets_count')
        ).outerjoin(Asset).group_by(self.model.id)

        total = self.db.query(self.model).count()
        locations = query.limit(limit).offset(offset).all()

        return locations, total
