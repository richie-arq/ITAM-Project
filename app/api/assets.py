"""Asset API endpoints."""

import logging
from typing import Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.asset import AssetType, AssetStatus
from app.schemas.asset import AssetCreate, AssetUpdate, AssetResponse, AssetListResponse
from app.schemas.common import PaginatedResponse
from app.services.asset_service import AssetService
from app.utils.export import export_assets_csv, export_assets_xlsx
from app.utils.auth import verify_token

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/assets", tags=["Assets"])


@router.post("", response_model=AssetResponse, status_code=201)
def create_asset(
    asset_in: AssetCreate,
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Create a new asset."""
    try:
        service = AssetService(db)
        actor_user_id = int(token_data.get("sub"))
        asset = service.create_asset(asset_in, actor_user_id=actor_user_id)
        return asset
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating asset: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/{asset_id}", response_model=AssetResponse)
def get_asset(
    asset_id: int,
    db: Session = Depends(get_db)
):
    """Get asset by ID."""
    service = AssetService(db)
    asset = service.get_asset(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail=f"Asset {asset_id} not found")
    return asset


@router.get("", response_model=PaginatedResponse[AssetListResponse])
def list_assets(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    asset_type: Optional[AssetType] = Query(None),
    status: Optional[AssetStatus] = Query(None),
    location_id: Optional[int] = Query(None),
    assigned_user_id: Optional[int] = Query(None),
    brand: Optional[str] = Query(None),
    vendor: Optional[str] = Query(None),
    cost_center: Optional[str] = Query(None),
    purchase_date_from: Optional[date] = Query(None),
    purchase_date_to: Optional[date] = Query(None),
    order_by: str = Query("created_at"),
    order_direction: str = Query("desc"),
    db: Session = Depends(get_db)
):
    """List assets with advanced filtering."""
    service = AssetService(db)
    assets, total = service.filter_assets(
        asset_type=asset_type,
        status=status,
        location_id=location_id,
        assigned_user_id=assigned_user_id,
        brand=brand,
        vendor=vendor,
        cost_center=cost_center,
        purchase_date_from=purchase_date_from,
        purchase_date_to=purchase_date_to,
        order_by=order_by,
        order_direction=order_direction,
        limit=limit,
        offset=offset,
    )
    pages = (total + limit - 1) // limit
    return {
        "data": assets,
        "total": total,
        "limit": limit,
        "offset": offset,
        "pages": pages
    }


@router.get("/search/query", response_model=PaginatedResponse[AssetListResponse])
def search_assets(
    q: str = Query(..., min_length=2),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """Search assets by asset_tag, serial_number, or user name."""
    service = AssetService(db)
    assets, total = service.search_assets(q, limit=limit, offset=offset)
    pages = (total + limit - 1) // limit
    return {
        "data": assets,
        "total": total,
        "limit": limit,
        "offset": offset,
        "pages": pages
    }


@router.put("/{asset_id}", response_model=AssetResponse)
def update_asset(
    asset_id: int,
    asset_in: AssetUpdate,
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Update an asset."""
    try:
        service = AssetService(db)
        actor_user_id = int(token_data.get("sub"))
        asset = service.update_asset(asset_id, asset_in, actor_user_id=actor_user_id)
        if not asset:
            raise HTTPException(status_code=404, detail=f"Asset {asset_id} not found")
        return asset
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating asset: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.patch("/{asset_id}/assign", response_model=AssetResponse)
def assign_asset(
    asset_id: int,
    user_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Assign asset to a user."""
    try:
        service = AssetService(db)
        actor_user_id = int(token_data.get("sub"))
        asset = service.reassign_asset(asset_id, user_id, actor_user_id=actor_user_id)
        if not asset:
            raise HTTPException(status_code=404, detail=f"Asset {asset_id} not found")
        return asset
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error assigning asset: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.patch("/{asset_id}/status", response_model=AssetResponse)
def change_asset_status(
    asset_id: int,
    status: AssetStatus = Query(...),
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Change asset status."""
    try:
        service = AssetService(db)
        actor_user_id = int(token_data.get("sub"))
        asset = service.change_status(asset_id, status, actor_user_id=actor_user_id)
        if not asset:
            raise HTTPException(status_code=404, detail=f"Asset {asset_id} not found")
        return asset
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error changing asset status: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.delete("/{asset_id}", status_code=204)
def delete_asset(
    asset_id: int,
    reason: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Delete an asset with optional reason."""
    try:
        service = AssetService(db)
        actor_user_id = int(token_data.get("sub"))
        if not service.delete_asset(asset_id, actor_user_id=actor_user_id, reason=reason):
            raise HTTPException(status_code=404, detail=f"Asset {asset_id} not found")
    except Exception as e:
        logger.error(f"Error deleting asset: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/export/csv")
def export_assets_to_csv(
    asset_type: Optional[AssetType] = Query(None),
    status: Optional[AssetStatus] = Query(None),
    location_id: Optional[int] = Query(None),
    assigned_user_id: Optional[int] = Query(None),
    brand: Optional[str] = Query(None),
    vendor: Optional[str] = Query(None),
    cost_center: Optional[str] = Query(None),
    purchase_date_from: Optional[date] = Query(None),
    purchase_date_to: Optional[date] = Query(None),
    db: Session = Depends(get_db)
):
    """Export assets to CSV with filters."""
    try:
        service = AssetService(db)
        assets, _ = service.filter_assets(
            asset_type=asset_type,
            status=status,
            location_id=location_id,
            assigned_user_id=assigned_user_id,
            brand=brand,
            vendor=vendor,
            cost_center=cost_center,
            purchase_date_from=purchase_date_from,
            purchase_date_to=purchase_date_to,
            limit=10000,  # Max export limit
        )

        csv_content = export_assets_csv(assets)
        return StreamingResponse(
            iter([csv_content]),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=assets.csv"}
        )
    except Exception as e:
        logger.error(f"Error exporting CSV: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/export/xlsx")
def export_assets_to_xlsx(
    asset_type: Optional[AssetType] = Query(None),
    status: Optional[AssetStatus] = Query(None),
    location_id: Optional[int] = Query(None),
    assigned_user_id: Optional[int] = Query(None),
    brand: Optional[str] = Query(None),
    vendor: Optional[str] = Query(None),
    cost_center: Optional[str] = Query(None),
    purchase_date_from: Optional[date] = Query(None),
    purchase_date_to: Optional[date] = Query(None),
    db: Session = Depends(get_db)
):
    """Export assets to XLSX with filters."""
    try:
        service = AssetService(db)
        assets, _ = service.filter_assets(
            asset_type=asset_type,
            status=status,
            location_id=location_id,
            assigned_user_id=assigned_user_id,
            brand=brand,
            vendor=vendor,
            cost_center=cost_center,
            purchase_date_from=purchase_date_from,
            purchase_date_to=purchase_date_to,
            limit=10000,  # Max export limit
        )

        xlsx_content = export_assets_xlsx(assets)
        return StreamingResponse(
            iter([xlsx_content]),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": "attachment; filename=assets.xlsx"}
        )
    except Exception as e:
        logger.error(f"Error exporting XLSX: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
