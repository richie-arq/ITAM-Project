"""Audit Log service - Business logic."""

import logging
from typing import List, Optional
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog
from app.repositories.audit_log import AuditLogRepository

logger = logging.getLogger(__name__)


class AuditLogService:
    """Service for audit log management."""

    def __init__(self, db: Session):
        self.db = db
        self.repo = AuditLogRepository(db)

    def get_audit_log(self, log_id: int) -> Optional[AuditLog]:
        """Get audit log by ID."""
        return self.repo.get_by_id(log_id)

    def list_audit_logs(self, limit: int = 20, offset: int = 0) -> tuple[List[AuditLog], int]:
        """List all audit logs."""
        return self.repo.get_all(limit=limit, offset=offset)

    def get_entity_audit_logs(
        self,
        entity_type: str,
        entity_id: int,
        limit: int = 20,
        offset: int = 0
    ) -> tuple[List[AuditLog], int]:
        """Get audit logs for a specific entity."""
        return self.repo.get_by_entity(entity_type, entity_id, limit=limit, offset=offset)

    def filter_audit_logs(
        self,
        entity_type: Optional[str] = None,
        entity_id: Optional[int] = None,
        action: Optional[str] = None,
        actor_user_id: Optional[int] = None,
        trace_id: Optional[str] = None,
        search: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        limit: int = 20,
        offset: int = 0,
    ) -> tuple[List[AuditLog], int]:
        """Filter audit logs."""
        return self.repo.filter_advanced(
            entity_type=entity_type,
            entity_id=entity_id,
            action=action,
            actor_user_id=actor_user_id,
            trace_id=trace_id,
            search=search,
            start_date=start_date,
            end_date=end_date,
            limit=limit,
            offset=offset,
        )
