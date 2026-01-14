"""Repository for Area model."""

from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from app.models.area import Area
from app.repositories.base import BaseRepository


class AreaRepository(BaseRepository[Area]):
    """Repository for area database operations."""

    def __init__(self, session: Session):
        super().__init__(Area, session)
        self.session = session

    def get_by_name(self, name: str) -> Area:
        """Get area by name."""
        return self.session.query(Area).filter(Area.name == name).first()

    def list_all(self, limit: int = 100, offset: int = 0) -> tuple[list[Area], int]:
        """List all areas with pagination."""
        query = self.session.query(Area).order_by(Area.name)
        total = query.count()
        areas = query.limit(limit).offset(offset).all()
        return areas, total

    def filter_areas(self, search: str = None, department: str = None, limit: int = 100, offset: int = 0) -> tuple[list[Area], int]:
        """Filter areas by search term or department."""
        query = self.session.query(Area)

        if search:
            search_term = f"%{search}%"
            query = query.filter(
                or_(
                    Area.name.ilike(search_term),
                    Area.description.ilike(search_term),
                    Area.department.ilike(search_term)
                )
            )

        if department:
            query = query.filter(Area.department == department)

        total = query.count()
        areas = query.order_by(Area.name).limit(limit).offset(offset).all()
        return areas, total

    def get_with_asset_count(self, area_id: int) -> tuple[Area, int]:
        """Get area with count of assets assigned to it."""
        area = self.get(area_id)
        if not area:
            return None, 0

        asset_count = self.session.query(func.count()).select_from(
            self.session.query(Area).join(Area.assets).filter(Area.id == area_id)
        ).scalar() or 0

        return area, asset_count

    def get_by_department(self, department: str) -> list[Area]:
        """Get all areas in a department."""
        return self.session.query(Area).filter(Area.department == department).all()
