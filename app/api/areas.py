"""Area management API endpoints."""

import math
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.area import AreaCreate, AreaUpdate, AreaResponse
from app.schemas.common import PaginatedResponse
from app.services.area_service import AreaService
from app.utils.auth import verify_token

router = APIRouter(prefix="/areas", tags=["areas"])


@router.post("", response_model=AreaResponse, status_code=201)
async def create_area(
    area_data: AreaCreate,
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """Create a new area."""
    try:
        service = AreaService(db)
        actor_user_id = int(current_user.get("sub")) if current_user.get("sub") else None
        area = service.create_area(area_data, actor_user_id=actor_user_id)
        return area
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("", response_model=PaginatedResponse[AreaResponse])
async def list_areas(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    search: str = Query(None),
    department: str = Query(None),
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """List all areas with pagination and optional filtering."""
    try:
        service = AreaService(db)

        if search or department:
            areas, total = service.filter_areas(
                search=search,
                department=department,
                limit=limit,
                offset=offset
            )
        else:
            areas, total = service.list_areas(limit=limit, offset=offset)

        pages = math.ceil(total / limit) if limit > 0 else 0

        return {
            "data": areas,
            "total": total,
            "limit": limit,
            "offset": offset,
            "pages": pages
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{area_id}", response_model=AreaResponse)
async def get_area(
    area_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """Get a specific area by ID."""
    try:
        service = AreaService(db)
        area = service.get_area(area_id)
        return area
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{area_id}", response_model=AreaResponse)
async def update_area(
    area_id: int,
    area_data: AreaUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """Update an area."""
    try:
        service = AreaService(db)
        actor_user_id = int(current_user.get("sub")) if current_user.get("sub") else None
        area = service.update_area(area_id, area_data, actor_user_id=actor_user_id)
        return area
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{area_id}", status_code=204)
async def delete_area(
    area_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """Delete an area."""
    try:
        service = AreaService(db)
        actor_user_id = int(current_user.get("sub")) if current_user.get("sub") else None
        service.delete_area(area_id, actor_user_id=actor_user_id)
        return None
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
