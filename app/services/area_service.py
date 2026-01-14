"""Business logic for area management."""

from sqlalchemy.orm import Session
from app.models.area import Area
from app.models.audit_log import AuditLog
from app.repositories.area import AreaRepository
from app.schemas.area import AreaCreate, AreaUpdate
from datetime import datetime
import pytz

MEXICO_TZ = pytz.timezone('America/Mexico_City')

def get_mexico_time():
    """Get current time in Mexico City."""
    return datetime.now(MEXICO_TZ).replace(tzinfo=None)


class AreaService:
    """Service for area management."""

    def __init__(self, session: Session):
        self.session = session
        self.repository = AreaRepository(session)

    def create_area(self, area_data: AreaCreate, actor_user_id: int = None) -> Area:
        """Create a new area."""
        # Check if area with same name already exists
        existing = self.repository.get_by_name(area_data.name)
        if existing:
            raise ValueError(f"Area with name '{area_data.name}' already exists")

        area = Area(
            name=area_data.name,
            description=area_data.description,
            department=area_data.department,
            manager_id=area_data.manager_id
        )

        self.session.add(area)
        self.session.flush()

        # Create audit log
        if actor_user_id:
            audit_log = AuditLog(
                actor_user_id=actor_user_id,
                entity_type="Area",
                entity_id=area.id,
                action="create",
                timestamp=get_mexico_time(),
                after={
                    "name": area.name,
                    "description": area.description,
                    "department": area.department,
                    "manager_id": area.manager_id
                }
            )
            self.session.add(audit_log)

        self.session.commit()
        return area

    def get_area(self, area_id: int) -> Area:
        """Get area by ID."""
        area = self.repository.get(area_id)
        if not area:
            raise ValueError(f"Area with ID {area_id} not found")
        return area

    def list_areas(self, limit: int = 100, offset: int = 0) -> tuple[list[Area], int]:
        """List all areas."""
        return self.repository.list_all(limit=limit, offset=offset)

    def filter_areas(self, search: str = None, department: str = None, limit: int = 100, offset: int = 0) -> tuple[list[Area], int]:
        """Filter areas."""
        return self.repository.filter_areas(search=search, department=department, limit=limit, offset=offset)

    def update_area(self, area_id: int, area_data: AreaUpdate, actor_user_id: int = None) -> Area:
        """Update an area."""
        area = self.get_area(area_id)

        # Get old values for audit
        old_values = {
            "name": area.name,
            "description": area.description,
            "department": area.department,
            "manager_id": area.manager_id
        }

        # Update fields
        update_data = area_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(area, field, value)

        self.session.flush()

        # Create audit log if anything changed
        if actor_user_id:
            new_values = {
                "name": area.name,
                "description": area.description,
                "department": area.department,
                "manager_id": area.manager_id
            }
            if old_values != new_values:
                audit_log = AuditLog(
                    actor_user_id=actor_user_id,
                    entity_type="Area",
                    entity_id=area.id,
                    action="update",
                    timestamp=get_mexico_time(),
                    before=old_values,
                    after=new_values
                )
                self.session.add(audit_log)

        self.session.commit()
        return area

    def delete_area(self, area_id: int, actor_user_id: int = None) -> bool:
        """Delete an area."""
        area = self.get_area(area_id)

        # Create audit log
        if actor_user_id:
            audit_log = AuditLog(
                actor_user_id=actor_user_id,
                entity_type="Area",
                entity_id=area.id,
                action="delete",
                timestamp=get_mexico_time(),
                before={
                    "name": area.name,
                    "description": area.description,
                    "department": area.department,
                    "manager_id": area.manager_id
                }
            )
            self.session.add(audit_log)

        self.repository.delete(area_id)
        self.session.commit()
        return True

    def get_areas_by_department(self, department: str) -> list[Area]:
        """Get all areas in a department."""
        return self.repository.get_by_department(department)
