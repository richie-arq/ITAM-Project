"""Location API endpoints."""

import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.location import LocationCreate, LocationUpdate, LocationResponse, LocationDetailResponse
from app.schemas.common import PaginatedResponse
from app.services.location_service import LocationService
from app.utils.auth import verify_token

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/locations", tags=["Locations"])


@router.post("", response_model=LocationResponse, status_code=201)
def create_location(
    location_in: LocationCreate,
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Create a new location."""
    try:
        service = LocationService(db)
        actor_user_id = int(token_data.get("sub"))
        location = service.create_location(location_in, actor_user_id=actor_user_id)
        return location
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating location: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/{location_id}", response_model=LocationResponse)
def get_location(
    location_id: int,
    db: Session = Depends(get_db)
):
    """Get location by ID."""
    service = LocationService(db)
    location = service.get_location(location_id)
    if not location:
        raise HTTPException(status_code=404, detail=f"Location {location_id} not found")
    return location


@router.get("", response_model=PaginatedResponse[LocationResponse])
def list_locations(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """List all locations with pagination."""
    service = LocationService(db)
    locations, total = service.list_locations(limit=limit, offset=offset)
    pages = (total + limit - 1) // limit
    return {
        "data": locations,
        "total": total,
        "limit": limit,
        "offset": offset,
        "pages": pages
    }


@router.put("/{location_id}", response_model=LocationResponse)
def update_location(
    location_id: int,
    location_in: LocationUpdate,
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Update a location."""
    try:
        service = LocationService(db)
        actor_user_id = int(token_data.get("sub"))
        location = service.update_location(location_id, location_in, actor_user_id=actor_user_id)
        if not location:
            raise HTTPException(status_code=404, detail=f"Location {location_id} not found")
        return location
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating location: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.delete("/{location_id}", status_code=204)
def delete_location(
    location_id: int,
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Delete a location."""
    try:
        service = LocationService(db)
        actor_user_id = int(token_data.get("sub"))
        if not service.delete_location(location_id, actor_user_id=actor_user_id):
            raise HTTPException(status_code=404, detail=f"Location {location_id} not found")
    except Exception as e:
        logger.error(f"Error deleting location: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
