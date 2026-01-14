"""Audit Log model."""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, Index, UUID
import enum
import pytz
import uuid

from app.db.base import Base

# Mexico City timezone
MEXICO_TZ = pytz.timezone('America/Mexico_City')

def get_mexico_time():
    """Get current time in Mexico City."""
    return datetime.now(MEXICO_TZ).replace(tzinfo=None)


class AuditAction(str, enum.Enum):
    """Audit action types."""
    CREATE = "create"
    UPDATE = "update"
    DELETE = "delete"
    REASSIGN = "reassign"
    STATUS_CHANGE = "status_change"


class AuditLog(Base):
    """Audit log for tracking entity changes."""

    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    trace_id = Column(String(36), unique=True, nullable=False, index=True, default=lambda: str(uuid.uuid4()))  # Unique trace ID
    actor_user_id = Column(Integer, nullable=True, index=True)  # User who performed the action
    timestamp = Column(DateTime, default=get_mexico_time, nullable=False, index=True)
    entity_type = Column(String(50), nullable=False, index=True)  # "Asset", "Location", "User"
    entity_id = Column(Integer, nullable=False, index=True)
    action = Column(String(50), nullable=False, index=True)  # create, update, delete, etc.
    before = Column(JSON, nullable=True)  # Previous state
    after = Column(JSON, nullable=True)  # New state
    details = Column(Text, nullable=True)  # Additional details

    __table_args__ = (
        Index("ix_audit_entity", "entity_type", "entity_id"),
        Index("ix_audit_timestamp_actor", "timestamp", "actor_user_id"),
    )

    def __repr__(self):
        return f"<AuditLog {self.id}: {self.action} on {self.entity_type}({self.entity_id})>"
