"""Audit Log schemas."""

from datetime import datetime
from typing import Optional, Any, Dict
from pydantic import BaseModel, Field


class AuditLogResponse(BaseModel):
    """Audit log response schema."""
    id: int
    trace_id: str
    actor_user_id: Optional[int] = None
    timestamp: datetime
    entity_type: str
    entity_id: int
    action: str
    before: Optional[Dict[str, Any]] = None
    after: Optional[Dict[str, Any]] = None
    details: Optional[str] = None

    class Config:
        from_attributes = True


class PaginatedAuditLog(BaseModel):
    """Paginated audit log response."""
    data: list[AuditLogResponse]
    total: int
    limit: int
    offset: int
    pages: int


class AuditLogFilter(BaseModel):
    """Audit log filter criteria."""
    entity_type: Optional[str] = None
    entity_id: Optional[int] = None
    action: Optional[str] = None
    actor_user_id: Optional[int] = None
    trace_id: Optional[str] = None
    search: Optional[str] = None  # General search field
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    limit: int = Field(20, ge=1, le=100)
    offset: int = Field(0, ge=0)
