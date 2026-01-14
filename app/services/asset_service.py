"""Asset service - Business logic."""

import logging
from typing import List, Optional
from datetime import date
from sqlalchemy.orm import Session

from app.models.asset import Asset, AssetStatus, AssetType
from app.models.user import User
from app.repositories.asset import AssetRepository
from app.repositories.user import UserRepository
from app.repositories.location import LocationRepository
from app.repositories.audit_log import AuditLogRepository
from app.schemas.asset import AssetCreate, AssetUpdate

logger = logging.getLogger(__name__)


class AssetService:
    """Service for asset management."""

    def __init__(self, db: Session):
        self.db = db
        self.repo = AssetRepository(db)
        self.user_repo = UserRepository(db)
        self.location_repo = LocationRepository(db)
        self.audit_repo = AuditLogRepository(db)

    def create_asset(self, asset_in: AssetCreate, actor_user_id: Optional[int] = None) -> Asset:
        """Create a new asset."""
        # Validate uniqueness
        if self.repo.get_by_internal_id(asset_in.internal_id):
            raise ValueError(f"Asset with internal_id {asset_in.internal_id} already exists")

        if self.repo.get_by_serial_number(asset_in.serial_number):
            raise ValueError(f"Asset with serial_number {asset_in.serial_number} already exists")

        if self.repo.get_by_asset_tag(asset_in.asset_tag):
            raise ValueError(f"Asset with asset_tag {asset_in.asset_tag} already exists")

        # Validate location exists
        location = self.location_repo.get_by_id(asset_in.location_id)
        if not location:
            raise ValueError(f"Location {asset_in.location_id} does not exist")

        # Validate assigned user if provided
        if asset_in.assigned_user_id:
            user = self.user_repo.get_by_id(asset_in.assigned_user_id)
            if not user:
                raise ValueError(f"User {asset_in.assigned_user_id} does not exist")

        asset_data = asset_in.model_dump()
        asset = self.repo.create(asset_data)
        self.repo.commit()

        # Log the creation - don't log detailed data due to serialization issues
        try:
            self.audit_repo.create_log(
                actor_user_id=actor_user_id,
                entity_type="Asset",
                entity_id=asset.id,
                action="create",
                details=f"Asset created: {asset.internal_id}",
            )
            self.audit_repo.commit()
        except Exception as e:
            logger.warning(f"Failed to create audit log for asset {asset.id}: {e}")
            # Don't re-raise - asset was created successfully, just skip audit logging

        logger.info(f"Asset created: {asset.id} - {asset.internal_id}")
        return asset

    def get_asset(self, asset_id: int) -> Optional[Asset]:
        """Get asset by ID."""
        return self.repo.get_by_id(asset_id)

    def get_asset_by_internal_id(self, internal_id: str) -> Optional[Asset]:
        """Get asset by internal ID."""
        return self.repo.get_by_internal_id(internal_id)

    def list_assets(self, limit: int = 20, offset: int = 0) -> tuple[List[Asset], int]:
        """List all assets."""
        return self.repo.get_all(limit=limit, offset=offset)

    def filter_assets(
        self,
        asset_type: Optional[AssetType] = None,
        status: Optional[AssetStatus] = None,
        location_id: Optional[int] = None,
        assigned_user_id: Optional[int] = None,
        brand: Optional[str] = None,
        vendor: Optional[str] = None,
        cost_center: Optional[str] = None,
        purchase_date_from: Optional[date] = None,
        purchase_date_to: Optional[date] = None,
        order_by: str = "created_at",
        order_direction: str = "desc",
        limit: int = 20,
        offset: int = 0,
    ) -> tuple[List[Asset], int]:
        """Filter assets with advanced criteria."""
        return self.repo.filter_advanced(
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

    def search_assets(self, query: str, limit: int = 20, offset: int = 0) -> tuple[List[Asset], int]:
        """Search assets."""
        return self.repo.search(query, limit=limit, offset=offset)

    def update_asset(
        self,
        asset_id: int,
        asset_in: AssetUpdate,
        actor_user_id: Optional[int] = None
    ) -> Optional[Asset]:
        """Update an asset."""
        asset = self.repo.get_by_id(asset_id)
        if not asset:
            return None

        # Validate uniqueness if fields are being updated
        if asset_in.internal_id and asset_in.internal_id != asset.internal_id:
            if self.repo.get_by_internal_id(asset_in.internal_id):
                raise ValueError(f"Asset with internal_id {asset_in.internal_id} already exists")

        if asset_in.serial_number and asset_in.serial_number != asset.serial_number:
            if self.repo.get_by_serial_number(asset_in.serial_number):
                raise ValueError(f"Asset with serial_number {asset_in.serial_number} already exists")

        if asset_in.asset_tag and asset_in.asset_tag != asset.asset_tag:
            if self.repo.get_by_asset_tag(asset_in.asset_tag):
                raise ValueError(f"Asset with asset_tag {asset_in.asset_tag} already exists")

        # Validate location if being updated
        if asset_in.location_id and asset_in.location_id != asset.location_id:
            location = self.location_repo.get_by_id(asset_in.location_id)
            if not location:
                raise ValueError(f"Location {asset_in.location_id} does not exist")

        # Validate assigned user if being updated
        if asset_in.assigned_user_id is not None and asset_in.assigned_user_id != asset.assigned_user_id:
            if asset_in.assigned_user_id:
                user = self.user_repo.get_by_id(asset_in.assigned_user_id)
                if not user:
                    raise ValueError(f"User {asset_in.assigned_user_id} does not exist")

        # Get before state
        before_data = {
            "id": asset.id,
            "internal_id": asset.internal_id,
            "asset_type": asset.asset_type.value,
            "status": asset.status.value,
            "location_id": asset.location_id,
            "assigned_user_id": asset.assigned_user_id,
        }

        # Update only provided fields
        update_data = asset_in.model_dump(exclude_unset=True)
        updated_asset = self.repo.update(asset_id, update_data)
        self.repo.commit()

        # Log the update
        after_data = {
            "id": updated_asset.id,
            "internal_id": updated_asset.internal_id,
            "asset_type": updated_asset.asset_type.value,
            "status": updated_asset.status.value,
            "location_id": updated_asset.location_id,
            "assigned_user_id": updated_asset.assigned_user_id,
        }

        self.audit_repo.create_log(
            actor_user_id=actor_user_id,
            entity_type="Asset",
            entity_id=asset_id,
            action="update",
            before=before_data,
            after=after_data,
        )
        self.audit_repo.commit()

        logger.info(f"Asset updated: {asset_id}")
        return updated_asset

    def reassign_asset(
        self,
        asset_id: int,
        new_user_id: Optional[int],
        actor_user_id: Optional[int] = None
    ) -> Optional[Asset]:
        """Reassign asset to a new user."""
        asset = self.repo.get_by_id(asset_id)
        if not asset:
            return None

        if new_user_id:
            user = self.user_repo.get_by_id(new_user_id)
            if not user:
                raise ValueError(f"User {new_user_id} does not exist")

        old_user_id = asset.assigned_user_id
        asset.assigned_user_id = new_user_id
        self.repo.db.flush()
        self.repo.commit()

        # Log the reassignment
        self.audit_repo.create_log(
            actor_user_id=actor_user_id,
            entity_type="Asset",
            entity_id=asset_id,
            action="reassign",
            before={"assigned_user_id": old_user_id},
            after={"assigned_user_id": new_user_id},
        )
        self.audit_repo.commit()

        logger.info(f"Asset {asset_id} reassigned from {old_user_id} to {new_user_id}")
        return asset

    def change_status(
        self,
        asset_id: int,
        new_status: AssetStatus,
        actor_user_id: Optional[int] = None
    ) -> Optional[Asset]:
        """Change asset status."""
        asset = self.repo.get_by_id(asset_id)
        if not asset:
            return None

        old_status = asset.status
        asset.status = new_status
        self.repo.db.flush()
        self.repo.commit()

        # Log the status change
        self.audit_repo.create_log(
            actor_user_id=actor_user_id,
            entity_type="Asset",
            entity_id=asset_id,
            action="status_change",
            before={"status": old_status.value},
            after={"status": new_status.value},
        )
        self.audit_repo.commit()

        logger.info(f"Asset {asset_id} status changed from {old_status} to {new_status}")
        return asset

    def delete_asset(self, asset_id: int, actor_user_id: Optional[int] = None, reason: Optional[str] = None) -> bool:
        """Delete an asset with optional reason."""
        asset = self.repo.get_by_id(asset_id)
        if not asset:
            return False

        # Get complete before state for audit with all asset data
        before_data = {
            "id": asset.id,
            "internal_id": asset.internal_id,
            "asset_type": asset.asset_type.value,
            "brand": asset.brand,
            "model": asset.model,
            "serial_number": asset.serial_number,
            "part_number": asset.part_number,
            "purchase_date": asset.purchase_date.isoformat() if asset.purchase_date else None,
            "warranty_start": asset.warranty_start.isoformat() if asset.warranty_start else None,
            "warranty_end": asset.warranty_end.isoformat() if asset.warranty_end else None,
            "status": asset.status.value,
            "location_id": asset.location_id,
            "assigned_user_id": asset.assigned_user_id,
            "cost_center": asset.cost_center,
            "rfid_qr": asset.rfid_qr,
            "asset_tag": asset.asset_tag,
            "vendor": asset.vendor,
            "acquisition_cost": str(asset.acquisition_cost) if asset.acquisition_cost else None,
            "owner": asset.owner,
            "created_at": asset.created_at.isoformat() if asset.created_at else None,
            "updated_at": asset.updated_at.isoformat() if asset.updated_at else None,
        }

        result = self.repo.delete(asset_id)
        self.repo.commit()

        if result:
            details = f"Motivo: {reason}" if reason else "Sin motivo especificado"
            self.audit_repo.create_log(
                actor_user_id=actor_user_id,
                entity_type="Asset",
                entity_id=asset_id,
                action="delete",
                before=before_data,
                details=details,
            )
            self.audit_repo.commit()
            logger.info(f"Asset deleted: {asset_id}")

        return result
