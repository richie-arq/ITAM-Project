"""Audit Log repository."""

from typing import List, Optional
from datetime import datetime, date
from enum import Enum
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc
import json

from app.models.audit_log import AuditLog
from app.repositories.base import BaseRepository


class AuditLogRepository(BaseRepository[AuditLog]):
    """Repository for AuditLog entity."""

    def __init__(self, db: Session):
        super().__init__(AuditLog, db)

    @staticmethod
    def _serialize_for_json(obj):
        """Convert non-JSON-serializable objects to JSON-compatible format."""
        try:
            # First try to JSON serialize to see if there are any issues
            json.dumps(obj, default=lambda o: o.isoformat() if isinstance(o, (date, datetime)) else o.value if isinstance(o, Enum) else str(o))
            return obj
        except (TypeError, AttributeError):
            # If that fails, recursively convert
            if isinstance(obj, dict):
                return {k: AuditLogRepository._serialize_for_json(v) for k, v in obj.items()}
            elif isinstance(obj, (list, tuple)):
                return [AuditLogRepository._serialize_for_json(item) for item in obj]
            elif isinstance(obj, (date, datetime)):
                return obj.isoformat()
            elif isinstance(obj, Enum):
                return obj.value
            else:
                return str(obj)

    def get_by_entity(self, entity_type: str, entity_id: int, limit: int = 100, offset: int = 0) -> tuple[List[AuditLog], int]:
        """Get audit logs for a specific entity."""
        query = self.db.query(self.model).filter(
            and_(
                self.model.entity_type == entity_type,
                self.model.entity_id == entity_id
            )
        ).order_by(desc(self.model.timestamp))

        total = query.count()
        logs = query.limit(limit).offset(offset).all()
        return logs, total

    def get_by_action(self, action: str, limit: int = 100, offset: int = 0) -> tuple[List[AuditLog], int]:
        """Get audit logs by action."""
        query = self.db.query(self.model).filter(self.model.action == action).order_by(desc(self.model.timestamp))
        total = query.count()
        logs = query.limit(limit).offset(offset).all()
        return logs, total

    def get_by_actor(self, actor_user_id: int, limit: int = 100, offset: int = 0) -> tuple[List[AuditLog], int]:
        """Get audit logs by actor user."""
        query = self.db.query(self.model).filter(self.model.actor_user_id == actor_user_id).order_by(desc(self.model.timestamp))
        total = query.count()
        logs = query.limit(limit).offset(offset).all()
        return logs, total

    def filter_advanced(
        self,
        entity_type: Optional[str] = None,
        entity_id: Optional[int] = None,
        action: Optional[str] = None,
        actor_user_id: Optional[int] = None,
        trace_id: Optional[str] = None,
        search: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        limit: int = 100,
        offset: int = 0,
    ) -> tuple[List[AuditLog], int]:
        """Advanced filtering for audit logs."""
        query = self.db.query(self.model)

        filters = []
        if entity_type:
            filters.append(self.model.entity_type == entity_type)
        if entity_id:
            filters.append(self.model.entity_id == entity_id)
        if action:
            filters.append(self.model.action == action)
        if actor_user_id:
            filters.append(self.model.actor_user_id == actor_user_id)
        if trace_id:
            filters.append(self.model.trace_id == trace_id)
        if search:
            # Search in trace_id, action, and details
            search_pattern = f"%{search}%"
            filters.append(or_(
                self.model.trace_id.ilike(search_pattern),
                self.model.action.ilike(search_pattern),
                self.model.details.ilike(search_pattern)
            ))
        if start_date:
            filters.append(self.model.timestamp >= start_date)
        if end_date:
            filters.append(self.model.timestamp <= end_date)

        if filters:
            query = query.filter(and_(*filters))

        query = query.order_by(desc(self.model.timestamp))
        total = query.count()
        logs = query.limit(limit).offset(offset).all()
        return logs, total

    def create_log(
        self,
        actor_user_id: Optional[int],
        entity_type: str,
        entity_id: int,
        action: str,
        before: Optional[dict] = None,
        after: Optional[dict] = None,
        details: Optional[str] = None,
    ) -> AuditLog:
        """Create an audit log entry."""
        # Serialize before and after to handle non-JSON-serializable objects
        before_serialized = self._serialize_for_json(before) if before else None
        after_serialized = self._serialize_for_json(after) if after else None

        log = self.model(
            actor_user_id=actor_user_id,
            entity_type=entity_type,
            entity_id=entity_id,
            action=action,
            before=before_serialized,
            after=after_serialized,
            details=details,
            timestamp=datetime.utcnow(),
        )
        self.db.add(log)
        self.db.flush()
        return log
