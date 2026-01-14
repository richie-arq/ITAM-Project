"""Asset repository."""

from typing import List, Optional
from datetime import date
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc

from app.models.asset import Asset, AssetStatus, AssetType
from app.repositories.base import BaseRepository


class AssetRepository(BaseRepository[Asset]):
    """Repository for Asset entity."""

    def __init__(self, db: Session):
        super().__init__(Asset, db)

    def get_by_internal_id(self, internal_id: str) -> Optional[Asset]:
        """Get asset by internal ID."""
        return self.db.query(self.model).filter(self.model.internal_id == internal_id).first()

    def get_by_serial_number(self, serial_number: str) -> Optional[Asset]:
        """Get asset by serial number."""
        return self.db.query(self.model).filter(self.model.serial_number == serial_number).first()

    def get_by_asset_tag(self, asset_tag: str) -> Optional[Asset]:
        """Get asset by asset tag."""
        return self.db.query(self.model).filter(self.model.asset_tag == asset_tag).first()

    def get_by_location(self, location_id: int, limit: int = 100, offset: int = 0) -> tuple[List[Asset], int]:
        """Get assets by location."""
        query = self.db.query(self.model).filter(self.model.location_id == location_id)
        total = query.count()
        assets = query.limit(limit).offset(offset).all()
        return assets, total

    def get_by_assigned_user(self, user_id: int, limit: int = 100, offset: int = 0) -> tuple[List[Asset], int]:
        """Get assets assigned to a user."""
        query = self.db.query(self.model).filter(self.model.assigned_user_id == user_id)
        total = query.count()
        assets = query.limit(limit).offset(offset).all()
        return assets, total

    def get_by_status(self, status: AssetStatus, limit: int = 100, offset: int = 0) -> tuple[List[Asset], int]:
        """Get assets by status."""
        query = self.db.query(self.model).filter(self.model.status == status)
        total = query.count()
        assets = query.limit(limit).offset(offset).all()
        return assets, total

    def get_by_type(self, asset_type: AssetType, limit: int = 100, offset: int = 0) -> tuple[List[Asset], int]:
        """Get assets by type."""
        query = self.db.query(self.model).filter(self.model.asset_type == asset_type)
        total = query.count()
        assets = query.limit(limit).offset(offset).all()
        return assets, total

    def filter_advanced(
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
        limit: int = 100,
        offset: int = 0,
    ) -> tuple[List[Asset], int]:
        """Advanced filtering for assets."""
        query = self.db.query(self.model)

        filters = []
        if asset_type:
            filters.append(self.model.asset_type == asset_type)
        if status:
            filters.append(self.model.status == status)
        if location_id:
            filters.append(self.model.location_id == location_id)
        if assigned_user_id:
            filters.append(self.model.assigned_user_id == assigned_user_id)
        if brand:
            filters.append(self.model.brand.ilike(f"%{brand}%"))
        if vendor:
            filters.append(self.model.vendor.ilike(f"%{vendor}%"))
        if cost_center:
            filters.append(self.model.cost_center == cost_center)
        if purchase_date_from:
            filters.append(self.model.purchase_date >= purchase_date_from)
        if purchase_date_to:
            filters.append(self.model.purchase_date <= purchase_date_to)

        if filters:
            query = query.filter(and_(*filters))

        total = query.count()

        # Apply ordering
        if hasattr(self.model, order_by):
            order_column = getattr(self.model, order_by)
            if order_direction.lower() == "asc":
                query = query.order_by(order_column.asc())
            else:
                query = query.order_by(order_column.desc())

        assets = query.limit(limit).offset(offset).all()
        return assets, total

    def search(self, query_text: str, limit: int = 100, offset: int = 0) -> tuple[List[Asset], int]:
        """Search assets by asset_tag, serial_number, or assigned user name."""
        from app.models.user import User

        query = self.db.query(self.model).outerjoin(User).filter(
            or_(
                self.model.asset_tag.ilike(f"%{query_text}%"),
                self.model.serial_number.ilike(f"%{query_text}%"),
                self.model.internal_id.ilike(f"%{query_text}%"),
                User.first_name.ilike(f"%{query_text}%"),
                User.last_name.ilike(f"%{query_text}%"),
            )
        )

        total = query.count()
        assets = query.limit(limit).offset(offset).all()
        return assets, total

    def get_expiring_warranty(self, days: int = 30) -> List[Asset]:
        """Get assets with warranty expiring within specified days."""
        from datetime import datetime, timedelta

        expiry_date = datetime.utcnow().date() + timedelta(days=days)
        return self.db.query(self.model).filter(
            and_(
                self.model.warranty_end <= expiry_date,
                self.model.warranty_end >= datetime.utcnow().date()
            )
        ).all()
