"""Audit Log API endpoints."""

import logging
from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.audit_log import AuditLogResponse, PaginatedAuditLog
from app.services.audit_log_service import AuditLogService

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/audit-log", tags=["Audit Log"])


@router.get("/{log_id}", response_model=AuditLogResponse)
def get_audit_log(
    log_id: int,
    db: Session = Depends(get_db)
):
    """Get audit log entry by ID."""
    service = AuditLogService(db)
    log = service.get_audit_log(log_id)
    if not log:
        raise HTTPException(status_code=404, detail=f"Audit log {log_id} not found")
    return log


@router.get("", response_model=PaginatedAuditLog)
def list_audit_logs(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    entity_type: Optional[str] = Query(None),
    entity_id: Optional[int] = Query(None),
    action: Optional[str] = Query(None),
    actor_user_id: Optional[int] = Query(None),
    trace_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    db: Session = Depends(get_db)
):
    """List audit logs with filtering and search."""
    try:
        service = AuditLogService(db)
        logs, total = service.filter_audit_logs(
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
        pages = (total + limit - 1) // limit
        return {
            "data": logs,
            "total": total,
            "limit": limit,
            "offset": offset,
            "pages": pages
        }
    except Exception as e:
        logger.error(f"Error listing audit logs: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/entity/{entity_type}/{entity_id}", response_model=PaginatedAuditLog)
def get_entity_audit_logs(
    entity_type: str,
    entity_id: int,
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """Get audit logs for a specific entity."""
    try:
        service = AuditLogService(db)
        logs, total = service.get_entity_audit_logs(
            entity_type=entity_type,
            entity_id=entity_id,
            limit=limit,
            offset=offset,
        )
        pages = (total + limit - 1) // limit
        return {
            "data": logs,
            "total": total,
            "limit": limit,
            "offset": offset,
            "pages": pages
        }
    except Exception as e:
        logger.error(f"Error fetching entity audit logs: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
